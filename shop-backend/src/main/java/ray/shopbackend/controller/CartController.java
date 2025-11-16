package ray.shopbackend.controller;

import ray.shopbackend.model.dto.AddToCartRequest;
import ray.shopbackend.model.dto.ApiResponse;
import ray.shopbackend.model.dto.CartDto;
import ray.shopbackend.model.entity.User;
import ray.shopbackend.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@Tag(name = "4. Cart", description = "購物車 API")
@SecurityRequirement(name = "bearerAuth") // 整個 Controller 都需要認證
@PreAuthorize("hasAuthority('ROLE_BUYER')") // 只有買家有購物車
public class CartController {

    private final CartService cartService;

    @GetMapping
    @Operation(summary = "獲取我的購物車")
    public ResponseEntity<ApiResponse<CartDto>> getMyCart(@AuthenticationPrincipal User user) {
        CartDto cart = cartService.getCart(user.getId());
        return ResponseEntity.ok(ApiResponse.success(cart));
    }

    @PostMapping("/add")
    @Operation(summary = "加入商品到購物車")
    public ResponseEntity<ApiResponse<CartDto>> addToCart(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody AddToCartRequest request) {
        CartDto cart = cartService.addToCart(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success(cart, "商品已加入購物車"));
    }

    @PutMapping("/update/{productId}")
    @Operation(summary = "更新購物車商品数量")
    public ResponseEntity<ApiResponse<CartDto>> updateQuantity(
            @AuthenticationPrincipal User user,
            @PathVariable Long productId,
            @RequestBody Map<String, Integer> payload) { // 簡單起見，使用 Map

        Integer quantity = payload.get("quantity");
        if (quantity == null) {
            throw new IllegalArgumentException("Quantity is required");
        }

        CartDto cart = cartService.updateCartItemQuantity(user.getId(), productId, quantity);
        return ResponseEntity.ok(ApiResponse.success(cart, "數量已更新"));
    }

    @DeleteMapping("/remove/{productId}")
    @Operation(summary = "從購物車移除商品")
    public ResponseEntity<ApiResponse<CartDto>> removeFromCart(
            @AuthenticationPrincipal User user,
            @PathVariable Long productId) {
        CartDto cart = cartService.removeFromCart(user.getId(), productId);
        return ResponseEntity.ok(ApiResponse.success(cart, "商品已移除"));
    }
}
