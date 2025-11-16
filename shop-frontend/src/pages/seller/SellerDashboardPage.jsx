import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchDashboardSummary,
  fetchDailyRevenueTrend,
  selectDashboardSummary,
  selectDailyRevenueTrend,
  selectDashboardSummaryStatus,
  selectDailyRevenueTrendStatus,
  selectDashboardSummaryError,
  selectDailyRevenueTrendError
} from '../../store/slices/dashboardSlice'
import { formatCurrency } from '../../utils/formatters' // 假設您有一個 formatCurrency
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

// 假設 utils/formatters.js 長這樣 (如果沒有請創建)
// src/utils/formatters.js
// export const formatCurrency = (amount) => {
//   if (amount === null || amount === undefined) return '$0.00';
//   return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
// };

export default function SellerDashboardPage() {
  const dispatch = useDispatch()

  const summary = useSelector(selectDashboardSummary)
  const dailyRevenueTrend = useSelector(selectDailyRevenueTrend)
  const summaryStatus = useSelector(selectDashboardSummaryStatus)
  const trendStatus = useSelector(selectDailyRevenueTrendStatus)
  const summaryError = useSelector(selectDashboardSummaryError)
  const trendError = useSelector(selectDailyRevenueTrendError)

  useEffect(() => {
    dispatch(fetchDashboardSummary())
    dispatch(fetchDailyRevenueTrend(7)) // 獲取最近7天的趨勢
  }, [dispatch])

  const isLoading = summaryStatus === 'loading' || trendStatus === 'loading'
  const hasError = summaryError || trendError

  if (isLoading) {
    return <div className="text-center py-8">載入中...</div>
  }

  if (hasError) {
    return (
      <div className="text-red-600 text-center py-8">
        錯誤: {summaryError || trendError}
      </div>
    )
  }

  return (
    <div className="p-6 bg-gray-50 rounded-lg shadow-md">
      <h1 className="text-4xl font-extrabold text-gray-800 mb-8">賣家儀表板</h1>

      {/* 總覽卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <DashboardCard
          title="總銷售額"
          value={formatCurrency(summary.totalRevenue)}
        />
        <DashboardCard title="總訂單數" value={summary.totalOrders} />
        <DashboardCard title="我的商品數" value={summary.totalProducts} />
      </div>

      {/* 每日銷售額趨勢圖 */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-6">
          最近 7 天銷售額趨勢
        </h2>
        {dailyRevenueTrend && dailyRevenueTrend.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={dailyRevenueTrend}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={value => formatCurrency(value)} />
              <Tooltip formatter={value => formatCurrency(value)} />
              <Line
                type="monotone"
                dataKey="totalRevenue"
                stroke="#8884d8"
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-600 text-center">
            沒有足夠的銷售數據可顯示圖表。
          </p>
        )}
      </div>
    </div>
  )
}

// 儀表板卡片組件
const DashboardCard = ({ title, value }) => (
  <div className="bg-white p-6 rounded-lg shadow-md flex flex-col justify-between h-36">
    <h3 className="text-lg font-medium text-gray-500 mb-2">{title}</h3>
    <p className="text-4xl font-bold text-gray-900">{value}</p>
  </div>
)
