package ray.shopbackend.model.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class CreateOrderRequest {

    @NotEmpty(message = "訂單明細不可為空")
    @Valid // 級聯驗證
    private List<OrderItemRequest> items;
}