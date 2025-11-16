package ray.shopbackend.model.dto; // (您的 package)

import ray.shopbackend.model.enums.OrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateOrderStatusRequest {
    @NotNull(message = "訂單狀態不可為空")
    private OrderStatus status;
}