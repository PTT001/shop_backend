import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// --- Async Thunks ---
export const fetchDashboardSummary = createAsyncThunk(
  'dashboard/fetchSummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/seller/dashboard/summary')
      return response.data.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch dashboard summary'
      )
    }
  }
)

export const fetchDailyRevenueTrend = createAsyncThunk(
  'dashboard/fetchDailyRevenueTrend',
  async (days = 7, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/seller/dashboard/daily-revenue-trend?days=${days}`
      )
      return response.data.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch daily revenue trend'
      )
    }
  }
)

// --- Slice ---
const initialState = {
  summary: {
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0
  },
  dailyRevenueTrend: [],
  summaryStatus: 'idle',
  summaryError: null,
  trendStatus: 'idle',
  trendError: null
}

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // Summary
      .addCase(fetchDashboardSummary.pending, state => {
        state.summaryStatus = 'loading'
        state.summaryError = null
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.summaryStatus = 'succeeded'
        state.summary = action.payload
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.summaryStatus = 'failed'
        state.summaryError = action.payload
      })
      // Daily Revenue Trend
      .addCase(fetchDailyRevenueTrend.pending, state => {
        state.trendStatus = 'loading'
        state.trendError = null
      })
      .addCase(fetchDailyRevenueTrend.fulfilled, (state, action) => {
        state.trendStatus = 'succeeded'
        state.dailyRevenueTrend = action.payload
      })
      .addCase(fetchDailyRevenueTrend.rejected, (state, action) => {
        state.trendStatus = 'failed'
        state.trendError = action.payload
      })
  }
})

export default dashboardSlice.reducer

// --- Selectors ---
export const selectDashboardSummary = state => state.dashboard.summary
export const selectDailyRevenueTrend = state =>
  state.dashboard.dailyRevenueTrend
export const selectDashboardSummaryStatus = state =>
  state.dashboard.summaryStatus
export const selectDashboardSummaryError = state => state.dashboard.summaryError
export const selectDailyRevenueTrendStatus = state =>
  state.dashboard.trendStatus
export const selectDailyRevenueTrendError = state => state.dashboard.trendError
