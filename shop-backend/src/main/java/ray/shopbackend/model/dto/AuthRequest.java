package ray.shopbackend.model.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

@Data
public class AuthRequest {
    @NotEmpty(message = "Email 不可為空")
    @Email(message = "Email 格式不正確")
    private String email;

    @NotEmpty(message = "密碼不可為空")
    private String password;
}
