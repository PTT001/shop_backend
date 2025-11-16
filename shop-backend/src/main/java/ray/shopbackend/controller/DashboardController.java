package ray.shopbackend.controller; // (您的 package)

import ray.shopbackend.model.dto.ApiResponse;
import ray.shopbackend.model.dto.DailyRevenueDto;
import ray.shopbackend.model.entity.User;
import ray.shopbackend.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/seller/dashboard")
@RequiredArgsConstructor
@Tag(name = "7. Seller Dashboard", description = "賣家儀表板 API")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasAuthority('ROLE_SELLER')")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    @Operation(summary = "獲取賣家儀表板總覽數據 (總銷售額, 總訂單, 總商品)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardSummary(
            @AuthenticationPrincipal User user) {

        BigDecimal totalRevenue = dashboardService.getTotalRevenue(user.getId());
        Long totalOrders = dashboardService.getTotalOrders(user.getId());
        Long totalProducts = dashboardService.getTotalProducts(user.getId());

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRevenue", totalRevenue);
        summary.put("totalOrders", totalOrders);
        summary.put("totalProducts", totalProducts);

        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    @GetMapping("/daily-revenue-trend")
    @Operation(summary = "獲取最近 N 天的每日銷售額趨勢")
    public ResponseEntity<ApiResponse<List<DailyRevenueDto>>> getDailyRevenueTrend(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "7") int days) {
        List<DailyRevenueDto> trend = dashboardService.getDailyRevenueTrend(user.getId(), days);
        return ResponseEntity.ok(ApiResponse.success(trend));
    }
}