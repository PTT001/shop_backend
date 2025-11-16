package ray.shopbackend.service;

import ray.shopbackend.exception.ProductNotFoundException;
import ray.shopbackend.model.dto.ProductCreateUpdateDto;
import ray.shopbackend.model.dto.ProductDto;
import ray.shopbackend.model.entity.Product;
import ray.shopbackend.model.entity.User;
import ray.shopbackend.model.enums.ProductStatus;
import ray.shopbackend.model.mapper.ProductMapper;
import ray.shopbackend.repository.ProductRepository;
import ray.shopbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductMapper productMapper;

    /**
     * 獲取賣家自己的商品列表 (分頁)
     */
    @Transactional(readOnly = true)
    public Page<ProductDto> getProductsBySeller(Long sellerId, Pageable pageable) {
        return productRepository.findBySellerId(sellerId, pageable)
                .map(productMapper::toDto);
    }

    /**
     * 獲取賣家自己的單一商品 (用於編輯)
     */
    @Transactional(readOnly = true)
    public ProductDto getProductByIdAndSeller(Long productId, Long sellerId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("商品不存在: " + productId));

        if (!product.getSeller().getId().equals(sellerId)) {
            throw new AccessDeniedException("您無權訪問此商品");
        }

        return productMapper.toDto(product);
    }

    /**
     * 賣家 - 建立新商品
     */
    public ProductDto createProduct(ProductCreateUpdateDto dto, Long sellerId) {
        User seller = userRepository.getReferenceById(sellerId);

        Product product = Product.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .stockQuantity(dto.getStockQuantity())
                .category(dto.getCategory())
                .seller(seller)
                .status(ProductStatus.ACTIVE) // 預設上架
                .build();

        Product savedProduct = productRepository.save(product);
        return productMapper.toDto(savedProduct);
    }

    /**
     * 賣家 - 更新商品
     */
    public ProductDto updateProduct(Long productId, ProductCreateUpdateDto dto, Long sellerId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("商品不存在: " + productId));

        // 驗證是否為該賣家的商品
        if (!product.getSeller().getId().equals(sellerId)) {
            throw new AccessDeniedException("您無權修改此商品");
        }

        // 更新資料
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setStockQuantity(dto.getStockQuantity());
        product.setCategory(dto.getCategory());

        Product updatedProduct = productRepository.save(product);
        return productMapper.toDto(updatedProduct);
    }

    /**
     * 賣家 - 刪除商品
     */
    public void deleteProduct(Long productId, Long sellerId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("商品不存在: " + productId));

        if (!product.getSeller().getId().equals(sellerId)) {
            throw new AccessDeniedException("您無權刪除此商品");
        }

        // (注意：如果商品有關聯訂單，直接刪除可能會失敗，取決於資料庫約束)
        // 更好的做法是將商品狀態設為 INACTIVE
        productRepository.delete(product);
    }
}
