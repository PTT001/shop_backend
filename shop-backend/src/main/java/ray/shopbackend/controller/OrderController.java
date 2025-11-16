package ray.shopbackend.controller; // (您的 package)

import ray.shopbackend.model.dto.*;
import ray.shopbackend.model.entity.Order;
import ray.shopbackend.model.entity.User;
import ray.shopbackend.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "3. Orders", description = "訂單 API")
@SecurityRequirement(name = "bearerAuth") // 整個 Controller 都需要認證
public class OrderController {

    private final OrderService orderService;

    // --- 買家 API (BUYER) ---
    @PostMapping
    @Operation(summary = "買家 - 建立訂單 (高併發)")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<ApiResponse<OrderDTO>> createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            @AuthenticationPrincipal User user) {

        Long buyerId = user.getId();
        // 3. 接收 DTO
        OrderDTO orderDTO = orderService.createOrder(request, buyerId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(orderDTO, "訂單建立成功")); // 4. 回傳 DTO
    }

    // --- 賣家 API (SELLER) ---

    @GetMapping("/seller")
    @Operation(summary = "賣家 - 獲取我的訂單列表 (分頁)")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ApiResponse<Page<SellerOrderDto>>> getMyOrders(
            @AuthenticationPrincipal User user,
            Pageable pageable) {
        Page<SellerOrderDto> orders = orderService.getOrdersForSeller(user.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @PutMapping("/seller/{orderId}/status")
    @Operation(summary = "賣家 - 更新訂單狀態")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ApiResponse<Order>> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request,
            @AuthenticationPrincipal User user) {
        Order updatedOrder = orderService.updateOrderStatus(orderId, request.getStatus(), user.getId());
        return ResponseEntity.ok(ApiResponse.success(updatedOrder, "訂單狀態已更新"));
    }
}