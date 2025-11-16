package ray.shopbackend.model.dto;

import lombok.Data;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Data
public class OrderItemRequest {

    @NotNull(message = "商品 ID 不可為空")
    private Long productId;

    @NotNull(message = "數量不可為空")
    @Min(value = 1, message = "商品數量至少為 1")
    private Integer quantity;
}
