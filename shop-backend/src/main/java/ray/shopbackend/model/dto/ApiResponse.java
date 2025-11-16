package ray.shopbackend.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ApiResponse<T> {
    private boolean success;
    private T data;
    private String message;
    private final LocalDateTime timestamp = LocalDateTime.now();

    public static <T> ApiResponse<T> success(T data) {
        // 呼叫 3 參數建構子，移除 ', null'
        return new ApiResponse<>(true, data, "Request successful");
    }

    public static <T> ApiResponse<T> success(T data, String message) {
        // 呼叫 3 參數建構子，移除 ', null'
        return new ApiResponse<>(true, data, message);
    }
}
