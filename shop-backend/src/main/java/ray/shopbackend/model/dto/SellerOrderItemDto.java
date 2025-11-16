package ray.shopbackend.model.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class SellerOrderItemDto {
    private Long productId;
    private String productName;
    private BigDecimal price;
    private Integer quantity;
}
