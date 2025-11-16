package ray.shopbackend.model.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class CartItemDto {
    private Long id;
    private Long productId;
    private String productName;
    private String productImageUrl; // (我們用一個暫時代替)
    private BigDecimal price;
    private Integer quantity;
}
