package ray.shopbackend.model.entity; // (您的 package)

import ray.shopbackend.model.enums.Role;
import com.fasterxml.jackson.annotation.JsonIgnore; // 1. (新) 引入 @JsonIgnore
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Collection;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "users")
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false)
    @JsonIgnore // (推薦) 永遠不要在 API 回應中回傳密碼
    private String password;

    @Column(nullable = false, length = 50)
    private String username;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "role_type")
    private Role role;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, columnDefinition = "TIMESTPTZ")
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", columnDefinition = "TIMESTPTZ")
    private LocalDateTime updatedAt;

    // --- UserDetails 介面實作 ---

    @Override
    @JsonIgnore // 2. (修正) 告訴 Jackson 序列化時忽略此方法
    public Collection<? extends GrantedAuthority> getAuthorities() {
        if (this.role == null) {
            return List.of();
        }
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        // 我們使用 email 作為 Spring Security 的 username
        return email;
    }

    // 讓 UserDetails 介面回傳我們真正的 username 欄位
    public String getRealUsername() {
        return this.username;
    }

    @Override
    @JsonIgnore // 3. (推薦) 告訴 Jackson 忽略此方法
    public String getPassword() {
        return password;
    }

    @Override
    @JsonIgnore // 4. (推薦) 告訴 Jackson 忽略此方法
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    @JsonIgnore // 5. (推薦) 告訴 Jackson 忽略此方法
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    @JsonIgnore // 6. (推薦) 告訴 Jackson 忽略此方法
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    @JsonIgnore // 7. (推薦) 告訴 Jackson 忽略此方法
    public boolean isEnabled() {
        return true;
    }

    // --- (重要) 為了匹配 PostgreSQL 的 TIMESTAMPTZ ---

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now(ZoneOffset.UTC);
        this.updatedAt = LocalDateTime.now(ZoneOffset.UTC);
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now(ZoneOffset.UTC);
    }
}