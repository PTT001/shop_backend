package ray.shopbackend.model.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import ray.shopbackend.model.enums.Role;

@Data
public class RegisterRequest {
    @NotEmpty(message = "Email 不可為空")
    @Email(message = "Email 格式不正確")
    private String email;

    @NotEmpty(message = "密碼不可為空")
    @Size(min = 6, message = "密碼長度至少 6 位")
    private String password;

    @NotEmpty(message = "用戶名稱不可為空")
    private String username;

    @NotNull(message = "角色不可為空")
    private Role role; // 註冊時選擇 BUYER 或 SELLER
}
