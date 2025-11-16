package ray.shopbackend.model.dto;

import lombok.Data;
import ray.shopbackend.model.enums.OrderStatus; // 確保 import 正確

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderDTO {
    private Long id;
    private String orderNumber;
    private OrderStatus status;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private String buyerUsername; // 我們將從 User 實體中提取
    private List<OrderItemDTO> items;
}
