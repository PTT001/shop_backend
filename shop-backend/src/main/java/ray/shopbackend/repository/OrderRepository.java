package ray.shopbackend.repository; // (您的 package)

import ray.shopbackend.model.entity.Order;
import ray.shopbackend.model.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {

    Optional<Order> findByOrderNumber(String orderNumber);

    /**
     * 尋找特定買家的訂單 (分頁)
     */
    Page<Order> findByBuyerId(Long buyerId, Pageable pageable);

    /**
     * 尋找特定狀態的訂單
     */
    List<Order> findByStatus(OrderStatus status);

    /**
     * 尋找超時未付款的訂單
     *
     * @param status     訂單狀態 (PENDING)
     * @param cutoffTime 截止時間 (例如：15分鐘前)
     * @return 超時訂單列表
     */
    List<Order> findByStatusAndCreatedAtBefore(OrderStatus status, LocalDateTime cutoffTime);

    /**
     * (新) 根據賣家 ID 查詢相關訂單 (分頁)
     * 邏輯：查詢所有訂單 (Order)，
     * 條件是該訂單的訂單項目 (orderItems) 中
     * 至少有一項的商品 (product) 的賣家 ID (seller.id) 是指定的 sellerId。
     */
    @Query("SELECT DISTINCT o FROM Order o " +
            "JOIN o.orderItems oi " +
            "JOIN oi.product p " +
            "WHERE p.seller.id = :sellerId " +
            "ORDER BY o.createdAt DESC")
    Page<Order> findOrdersBySellerId(@Param("sellerId") Long sellerId, Pageable pageable);
}