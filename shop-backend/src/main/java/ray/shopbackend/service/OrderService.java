package ray.shopbackend.service; // (您的 package)

import jakarta.persistence.EntityNotFoundException;
import ray.shopbackend.exception.InsufficientStockException;
import ray.shopbackend.exception.ProductNotFoundException;
import ray.shopbackend.model.dto.*;
import ray.shopbackend.model.entity.*;
import ray.shopbackend.model.enums.OrderStatus;
import ray.shopbackend.model.mapper.OrderMapper;
import ray.shopbackend.mq.producer.OrderProducer;
import ray.shopbackend.repository.OrderRepository;
import ray.shopbackend.repository.ProductRepository;
import ray.shopbackend.repository.UserRepository;
import ray.shopbackend.util.RedisLockUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Slf4j
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;
    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private InventoryService inventoryService; // 注入庫存服務
    @Autowired
    private RedisLockUtil redisLockUtil; // 注入 Redis 鎖工具
    @Autowired
    private OrderProducer orderProducer; // 注入生產者

    // 解決 AOP 自我調用事務失效的問題
    @Autowired
    @Lazy
    private OrderService self;
    @Autowired
    private OrderMapper orderMapper;

    @Autowired
    private UserRepository userRepository;

    private static final String PRODUCT_LOCK_PREFIX = "lock:product:";
    private static final long LOCK_TIMEOUT_SECONDS = 10; // 鎖的過期時間

    /**
     * 建立訂單 (高併發入口)
     */
    public OrderDTO createOrder(CreateOrderRequest request, Long buyerId) {

        List<Long> productIds = request.getItems().stream()
                .map(OrderItemRequest::getProductId)
                .sorted()
                .distinct()
                .toList();

        String lockValue = UUID.randomUUID().toString();
        List<String> lockedKeys = new ArrayList<>();

        try {
            for (Long productId : productIds) {
                String lockKey = PRODUCT_LOCK_PREFIX + productId;
                if (!redisLockUtil.tryLock(lockKey, lockValue, LOCK_TIMEOUT_SECONDS)) {
                    log.warn("Failed to acquire lock for product: {}", productId);
                    // 拋出您前端正在處理的 RuntimeException
                    throw new RuntimeException("系統繁忙，請稍後再試 (Lock failed)");
                }
                lockedKeys.add(lockKey);
            }

            log.info("All locks acquired, proceeding to create order transactionally.");
            User buyer = User.builder().id(buyerId).build();

            // (返回類型修改為 OrderDTO)
            return self.executeCreateOrder(request, buyer, lockValue);
        } finally {
            for (String lockKey : lockedKeys) {
                if (!redisLockUtil.releaseLock(lockKey, lockValue)) {
                    log.error("Failed to release lock: {}", lockKey);
                }
            }
            log.info("All locks released.");
        }
    }

    /**
     * 執行訂單建立 (事務方法)
     */
    @Transactional(rollbackFor = Exception.class)
    public OrderDTO executeCreateOrder(CreateOrderRequest request, User buyer, String lockValue) {

        log.info("Executing transactional order creation. LockValue: {}", lockValue);

        String orderNumber = UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        User managedBuyer = userRepository.findById(buyer.getId())
                .orElseThrow(() -> new EntityNotFoundException("找不到用戶 ID: " + buyer.getId()));

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .buyer(managedBuyer) // <-- 使用 managedBuyer
                .status(OrderStatus.PENDING)
                .build();

        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemRequest itemRequest : request.getItems()) {
            Long productId = itemRequest.getProductId();
            Integer quantity = itemRequest.getQuantity();

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ProductNotFoundException("商品不存在: " + productId));

            try {
                inventoryService.deductStock(productId, quantity, orderNumber);
            } catch (InsufficientStockException | ProductNotFoundException e) {
                throw e;
            }

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productName(product.getName())
                    .price(product.getPrice())
                    .quantity(quantity)
                    .build();
            orderItems.add(orderItem);

            totalAmount = totalAmount.add(product.getPrice().multiply(new BigDecimal(quantity)));
        }

        order.setOrderItems(orderItems);
        order.setTotalAmount(totalAmount);

        Order savedOrder = orderRepository.save(order);

        log.info("Order created successfully. OrderNumber: {}", savedOrder.getOrderNumber());

        // --- (關鍵修改) ---
        // 1. 將 Entity 轉換為 DTO
        // 我們在事務內進行轉換，以確保所有 LAZY 屬性 (如 buyer.username) 都能被正確讀取
        OrderDTO orderDTO = orderMapper.toDto(savedOrder);

        // 2. 將乾淨的 DTO 發送到 RabbitMQ
        try {
            orderProducer.sendOrderForCancellationCheck(savedOrder.getId()); // 延遲佇列只需要 ID
            orderProducer.sendOrderCreatedNotification(orderDTO); // 通知佇列發送 DTO
        } catch (Exception e) {
            log.error("CRITICAL: Failed to send RabbitMQ message after order creation: {}", savedOrder.getOrderNumber(), e);
        }

        // 3. 返回 DTO
        return orderDTO;
    }

    /**
     * 取消訂單 (由 RabbitMQ Consumer 呼叫)
     */
    @Transactional(rollbackFor = Exception.class)
    public void cancelOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ProductNotFoundException("嘗試取消訂單失敗，訂單不存在: " + orderId));

        if (order.getStatus() != OrderStatus.PENDING) {
            log.warn("Order {} status is {}, not PENDING. Skipping cancellation.", orderId, order.getStatus());
            return;
        }

        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);

        log.info("Restocking inventory for cancelled order: {}", orderId);
        for (OrderItem item : order.getOrderItems()) {
            inventoryService.addStock(
                    item.getProduct().getId(),
                    item.getQuantity(),
                    order.getOrderNumber()
            );
        }

        log.info("Order {} successfully cancelled and stock restocked.", orderId);
    }

    /**
     * (新) 獲取特定賣家的訂單列表
     */
    @Transactional(readOnly = true)
    public Page<SellerOrderDto> getOrdersForSeller(Long sellerId, Pageable pageable) {
        Page<Order> orders = orderRepository.findOrdersBySellerId(sellerId, pageable);

        return orders.map(order -> convertToSellerOrderDto(order, sellerId));
    }

    /**
     * (新) 賣家更新訂單狀態
     */
    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatus newStatus, Long sellerId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ProductNotFoundException("訂單不存在: " + orderId));

        // 驗證 1：賣家是否真的參與了此訂單
        boolean sellerInvolved = order.getOrderItems().stream()
                .anyMatch(item -> item.getProduct().getSeller().getId().equals(sellerId));

        if (!sellerInvolved) {
            throw new AccessDeniedException("您無權修改此訂單");
        }

        // 驗證 2：狀態流轉邏輯
        if (newStatus == OrderStatus.SHIPPING && order.getStatus() != OrderStatus.PAID) {
            throw new IllegalArgumentException("只有『已付款』的訂單才能標記為『配送中』");
        }
        if (newStatus == OrderStatus.COMPLETED && order.getStatus() != OrderStatus.SHIPPING) {
            throw new IllegalArgumentException("只有『配送中』的訂單才能標記為『已完成』");
        }

        order.setStatus(newStatus);

        return orderRepository.save(order);
    }

    /**
     * (新) 輔助方法：將 Order 轉換為 SellerOrderDto
     */
    private SellerOrderDto convertToSellerOrderDto(Order order, Long sellerId) {
        SellerOrderDto dto = new SellerOrderDto();
        dto.setOrderId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setStatus(order.getStatus());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setBuyerUsername(order.getBuyer().getRealUsername());

        BigDecimal totalForSeller = BigDecimal.ZERO;

        List<SellerOrderItemDto> itemsForSeller = order.getOrderItems().stream()
                .filter(item -> item.getProduct().getSeller().getId().equals(sellerId))
                .map(item -> {
                    SellerOrderItemDto itemDto = new SellerOrderItemDto();
                    itemDto.setProductId(item.getProduct().getId());
                    itemDto.setProductName(item.getProductName());
                    itemDto.setPrice(item.getPrice());
                    itemDto.setQuantity(item.getQuantity());
                    return itemDto;
                })
                .collect(Collectors.toList());

        for (SellerOrderItemDto item : itemsForSeller) {
            totalForSeller = totalForSeller.add(item.getPrice().multiply(new BigDecimal(item.getQuantity())));
        }

        dto.setItemsForSeller(itemsForSeller);
        dto.setTotalAmountForSeller(totalForSeller);
        return dto;
    }

    @Transactional
    public Order markOrderAsPaid(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ProductNotFoundException("訂單不存在: " + orderId));

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new IllegalArgumentException("只有『待付款』的訂單才能標記為『已付款』");
        }

        order.setStatus(OrderStatus.PAID);
        log.warn("DEV TOOL: Order {} manually marked as PAID", orderId);

        // (未來可在此處發送 RabbitMQ 通知賣家「訂單已付款」)

        return orderRepository.save(order);
    }
}