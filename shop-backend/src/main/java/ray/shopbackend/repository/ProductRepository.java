package ray.shopbackend.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ray.shopbackend.model.entity.Product;
import ray.shopbackend.model.enums.ProductStatus;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    List<Product> findByStockQuantityLessThanAndStatus(int stockLevel, ProductStatus status);

    Page<Product> findBySellerId(Long sellerId, Pageable pageable);

    Page<Product> findByStatus(ProductStatus status, Pageable pageable);

    /**
     * 基於 SQL 的原子性庫存扣減 (依賴 WHERE 條件)
     *
     * @return 更新的行數 (1 = 成功, 0 = 失敗)
     */
    @Modifying
    @Query("UPDATE Product p SET p.stockQuantity = p.stockQuantity - :quantity " +
            "WHERE p.id = :productId AND p.stockQuantity >= :quantity")
    int deductStock(@Param("productId") Long productId, @Param("quantity") int quantity);

    /**
     * 回補庫存
     */
    @Modifying
    @Query("UPDATE Product p SET p.stockQuantity = p.stockQuantity + :quantity WHERE p.id = :productId")
    int addStock(@Param("productId") Long productId, @Param("quantity") int quantity);
}