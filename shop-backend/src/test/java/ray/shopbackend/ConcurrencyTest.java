package ray.shopbackend; // (您的 package)

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.test.context.support.WithMockUser;

import ray.shopbackend.exception.InsufficientStockException;
import ray.shopbackend.model.dto.CreateOrderRequest;
import ray.shopbackend.model.dto.OrderItemRequest;
import ray.shopbackend.model.entity.Product;
import ray.shopbackend.model.entity.User;
import ray.shopbackend.model.enums.ProductStatus;
import ray.shopbackend.model.enums.Role;
import ray.shopbackend.mq.producer.OrderProducer;
import ray.shopbackend.repository.OrderRepository;
import ray.shopbackend.repository.ProductRepository;
import ray.shopbackend.repository.UserRepository;
import ray.shopbackend.service.OrderService;

import java.math.BigDecimal;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
public class ConcurrencyTest {

    @Autowired
    private OrderService orderService;
    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private OrderRepository orderRepository;

    // (重要) 由於測試環境沒有 RabbitMQ，我們必須 Mock 它，否則測試會失敗
    @MockBean
    private OrderProducer orderProducer;

    private User testSeller;
    private User testBuyer;
    private Product testProduct;

    @BeforeEach
    void setUp() {
        // 清理環境
        orderRepository.deleteAll();
        productRepository.deleteAll();
        userRepository.deleteAll();

        // 1. 建立商家
        testSeller = User.builder().email("seller@test.com").username("Test Seller").password("123").role(Role.SELLER).build();
        userRepository.save(testSeller);

        // 2. 建立買家
        testBuyer = User.builder().email("buyer@test.com").username("Test Buyer").password("123").role(Role.BUYER).build();
        userRepository.save(testBuyer);

        // 3. 建立商品，設定庫存為 10
        testProduct = Product.builder()
                .name("併發測試商品")
                .seller(testSeller)
                .price(new BigDecimal(100))
                .stockQuantity(10) // (關鍵) 初始庫存 10
                .status(ProductStatus.ACTIVE)
                .build();
        productRepository.save(testProduct);
    }

    @Test
    @DisplayName("併發下單測試: 100 人搶購 10 件商品")
    @WithMockUser(username = "buyer@test.com", authorities = "ROLE_BUYER")
    void testConcurrentOrders() throws InterruptedException {

        int threadCount = 100; // 100 個執行緒
        int initialStock = 10; // 10 件庫存
        Long productId = testProduct.getId();
        Long buyerId = testBuyer.getId();

        // 建立執行緒池
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        // 倒數計時器，確保所有執行緒同時開始
        CountDownLatch startLatch = new CountDownLatch(1);
        // 倒數計時器，確保主執行緒等待所有子執行緒完成
        CountDownLatch doneLatch = new CountDownLatch(threadCount);

        // 成功和失敗的計數器 (原子操作)
        AtomicInteger successCount = new AtomicInteger(0);
        AtomicInteger failCount = new AtomicInteger(0);

        // 建立訂單請求 (每人買 1 件)
        OrderItemRequest itemRequest = new OrderItemRequest();
        itemRequest.setProductId(productId);
        itemRequest.setQuantity(1);
        CreateOrderRequest orderRequest = new CreateOrderRequest();
        orderRequest.setItems(List.of(itemRequest));

        // 4. 準備 100 個執行緒
        for (int i = 0; i < threadCount; i++) {
            executor.submit(() -> {
                try {
                    // 等待開始信號
                    startLatch.await();

                    // 執行核心邏輯：下單
                    orderService.createOrder(orderRequest, buyerId);

                    // 成功
                    successCount.incrementAndGet();
                } catch (InsufficientStockException e) {
                    // 庫存不足 (預期中的失敗)
                    failCount.incrementAndGet();
                } catch (Exception e) {
                    // 其他異常 (例如鎖失敗)
                    System.err.println("Unexpected error: " + e.getMessage());
                    failCount.incrementAndGet();
                } finally {
                    // 完成一個執行緒
                    doneLatch.countDown();
                }
            });
        }

        // 5. 釋放所有執行緒，開始搶購！
        startLatch.countDown();

        // 6. 等待所有 100 個執行緒執行完畢
        doneLatch.await();
        executor.shutdown();

        // 7. 驗證結果
        System.out.println("成功訂單數: " + successCount.get());
        System.out.println("失敗訂單數 (庫存不足): " + failCount.get());

        // (斷言) 成功下單的數量 必須 等於 初始庫存
        assertEquals(initialStock, successCount.get());

        // (斷言) 失敗的數量 必須 等於 總人數 - 初始庫存
        assertEquals(threadCount - initialStock, failCount.get());

        // (斷言) 驗證資料庫最終庫存
        Product finalProduct = productRepository.findById(productId).orElseThrow();
        assertEquals(0, finalProduct.getStockQuantity());

        // (斷言) 驗證訂單數量
        assertEquals(initialStock, orderRepository.count());
    }
}