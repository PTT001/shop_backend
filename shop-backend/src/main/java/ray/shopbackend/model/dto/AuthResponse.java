package ray.shopbackend.model.dto;

import lombok.Builder;
import lombok.Data;
import ray.shopbackend.model.enums.Role;

@Data
@Builder
public class AuthResponse {
    private String token;
    private Long id;
    private String email;
    private String username;
    private Role role;
}
