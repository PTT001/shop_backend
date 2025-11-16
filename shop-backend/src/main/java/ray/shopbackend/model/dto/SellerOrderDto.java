package ray.shopbackend.model.dto; // (您的 package)

import ray.shopbackend.model.enums.OrderStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class SellerOrderDto {
    private Long orderId;
    private String orderNumber;
    private OrderStatus status;
    private LocalDateTime createdAt;
    private String buyerUsername;
    private BigDecimal totalAmountForSeller; // 該賣家在此訂單中的總金額
    private List<SellerOrderItemDto> itemsForSeller; // 只包含該賣家的商品
}
