package ray.shopbackend.model.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductCreateUpdateDto {

    @NotEmpty(message = "商品名稱不可為空")
    private String name;

    private String description;

    @NotNull(message = "價格不可為空")
    @Min(value = 0, message = "價格不可為負數")
    private BigDecimal price;

    @NotNull(message = "庫存不可為空")
    @Min(value = 0, message = "庫存不可為負數")
    private Integer stockQuantity;

    private String category;
}
