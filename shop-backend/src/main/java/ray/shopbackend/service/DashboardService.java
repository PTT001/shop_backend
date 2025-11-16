package ray.shopbackend.service;

import ray.shopbackend.model.dto.DailyRevenueDto;
import ray.shopbackend.repository.DashboardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final DashboardRepository dashboardRepository;

    /**
     * 獲取賣家的儀表板總覽數據
     */
    public BigDecimal getTotalRevenue(Long sellerId) {
        return dashboardRepository.findTotalRevenueBySellerId(sellerId);
    }

    public Long getTotalOrders(Long sellerId) {
        return dashboardRepository.findTotalOrdersBySellerId(sellerId);
    }

    public Long getTotalProducts(Long sellerId) {
        return dashboardRepository.findTotalProductsBySellerId(sellerId);
    }

    /**
     * 獲取最近 N 天的每日銷售額趨勢
     *
     * @param sellerId 賣家ID
     * @param days     要查詢的天數 (例如 7)
     * @return 每日銷售額列表，包含沒有銷售的日期 (銷售額為 0)
     */
    public List<DailyRevenueDto> getDailyRevenueTrend(Long sellerId, int days) {
        LocalDate endDate = LocalDate.now(ZoneOffset.UTC);
        LocalDate startDate = endDate.minusDays(days - 1);
        LocalDateTime startDateTime = startDate.atStartOfDay();

        List<Object[]> results = dashboardRepository.findDailyRevenueBySellerIdAndDateRange(sellerId, startDateTime);

        // 將查詢結果轉換為 Map，以日期為鍵
        Map<LocalDate, BigDecimal> dailyRevenueMap = results.stream()
                .collect(Collectors.toMap(
                        row -> ((java.sql.Date) row[0]).toLocalDate(), // 從 Object[] 轉換為 LocalDate
                        row -> (BigDecimal) row[1]
                ));

        // 生成從 startDate 到 endDate 的所有日期，並填補沒有銷售的日期
        return IntStream.rangeClosed(0, days - 1)
                .mapToObj(startDate::plusDays)
                .map(date -> new DailyRevenueDto(date, dailyRevenueMap.getOrDefault(date, BigDecimal.ZERO)))
                .collect(Collectors.toList());
    }
}