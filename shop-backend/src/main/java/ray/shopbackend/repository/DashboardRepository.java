package ray.shopbackend.repository; // (您的 package)

import ray.shopbackend.model.entity.Product; // 1. 引入一個真實的 @Entity
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
// 2. 將 JpaRepository<Object, Long> 修正為 JpaRepository<Product, Long>
public interface DashboardRepository extends JpaRepository<Product, Long> {

    // 獲取賣家的總銷售額
    // (注意：我發現這裡有一個潛在的 Bug，order_items 表沒有 seller_id，我們必須
    // JOIN product 表。我將一併修正這個 SQL 查詢)
    @Query(value = "SELECT COALESCE(SUM(oi.price * oi.quantity), 0) " +
            "FROM order_items oi " +
            "JOIN orders o ON oi.order_id = o.id " +
            "JOIN products p ON oi.product_id = p.id " + // 修正：必須 JOIN products
            "WHERE p.seller_id = :sellerId AND o.status = 'COMPLETED'", nativeQuery = true)
    BigDecimal findTotalRevenueBySellerId(@Param("sellerId") Long sellerId);

    // 獲取賣家的總訂單數
    @Query(value = "SELECT COUNT(DISTINCT o.id) " +
            "FROM orders o " +
            "JOIN order_items oi ON o.id = oi.order_id " +
            "JOIN products p ON oi.product_id = p.id " + // 修正：必須 JOIN products
            "WHERE p.seller_id = :sellerId AND o.status = 'COMPLETED'", nativeQuery = true)
    Long findTotalOrdersBySellerId(@Param("sellerId") Long sellerId);

    // 獲取賣家的總商品數 (這個查詢是正確的)
    @Query(value = "SELECT COUNT(p.id) FROM products p WHERE p.seller_id = :sellerId", nativeQuery = true)
    Long findTotalProductsBySellerId(@Param("sellerId") Long sellerId);

    // 獲取最近 N 天的每日銷售額
    @Query(value = """
                SELECT DATE(o.created_at) AS date,
                       COALESCE(SUM(oi.price * oi.quantity), 0) AS totalRevenue
                FROM orders o
                JOIN order_items oi ON o.id = oi.order_id
                JOIN products p ON oi.product_id = p.id
                WHERE p.seller_id = :sellerId
                  AND o.status = 'COMPLETED'
                  AND o.created_at >= :startDate
                GROUP BY DATE(o.created_at)
                ORDER BY date ASC
            """, nativeQuery = true)
    List<Object[]> findDailyRevenueBySellerIdAndDateRange(@Param("sellerId") Long sellerId, @Param("startDate") LocalDateTime startDate);
}