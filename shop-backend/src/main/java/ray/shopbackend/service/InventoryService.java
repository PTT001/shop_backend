package ray.shopbackend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import ray.shopbackend.exception.InsufficientStockException;
import ray.shopbackend.exception.ProductNotFoundException;
import ray.shopbackend.model.entity.InventoryLog;
import ray.shopbackend.model.entity.Product;
import ray.shopbackend.model.enums.InventoryLogType;
import ray.shopbackend.repository.InventoryLogRepository;
import ray.shopbackend.repository.ProductRepository;

@Service
@Slf4j
public class InventoryService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InventoryLogRepository inventoryLogRepository;

    @Transactional(propagation = Propagation.MANDATORY)
    public void deductStock(Long productId, int quantity, String referenceId) {
        log.info("Deducting stock for product: {}, quantity: {}", productId, quantity);

        // 1. 查詢商品
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("商品不存在: " + productId));

        // 2. 檢查庫存是否充足
        if (product.getStockQuantity() < quantity) {
            log.warn("Insufficient stock for product: {}. Available: {}, Required: {}",
                    productId, product.getStockQuantity(), quantity);
            throw new InsufficientStockException("庫存不足: " + product.getName());
        }

        // 3. 扣減庫存
        int newStock = product.getStockQuantity() - quantity;
        product.setStockQuantity(newStock);
        productRepository.save(product);

        // 4. 記錄異動日誌
        logInventoryChange(product, -quantity, newStock, InventoryLogType.SALE, referenceId, "訂單銷售");

        log.info("Stock deducted for product: {}. New stock: {}", productId, newStock);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void addStock(Long productId, int quantity, String referenceId) {
        log.info("Adding stock for product: {}, quantity: {}", productId, quantity);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("商品不存在: " + productId));

        int newStock = product.getStockQuantity() + quantity;
        product.setStockQuantity(newStock);
        productRepository.save(product);

        // 記錄異動日誌
        logInventoryChange(product, quantity, newStock, InventoryLogType.RETURN, referenceId, "訂單取消/退貨");

        log.info("Stock added for product: {}. New stock: {}", productId, newStock);
    }

    /**
     * 記錄庫存異動
     */
    private void logInventoryChange(Product product, int quantityChange, int remainingStock,
                                    InventoryLogType type, String referenceId, String remark) {
        InventoryLog logEntry = InventoryLog.builder()
                .product(product)
                .type(type)
                .quantityChange(quantityChange)
                .remainingStock(remainingStock)
                .referenceId(referenceId)
                .remark(remark)
                .build();
        inventoryLogRepository.save(logEntry);
    }
}
