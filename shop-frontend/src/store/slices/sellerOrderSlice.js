import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// --- Async Thunks ---
export const fetchSellerOrders = createAsyncThunk(
  'sellerOrders/fetchList',
  async (pageable = { page: 0, size: 10 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams(pageable)
      const response = await api.get(`/orders/seller?${params.toString()}`)
      return response.data.data // Page<SellerOrderDto>
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch orders')
    }
  }
)

export const updateSellerOrderStatus = createAsyncThunk(
  'sellerOrders/updateStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/orders/seller/${orderId}/status`, {
        status
      })
      return response.data.data // 返回更新後的 Order
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update status'
      )
    }
  }
)

// --- Slice ---
const initialState = {
  orders: [],
  pageInfo: { totalPages: 0, number: 0, size: 10 },
  status: 'idle',
  error: null
}

const sellerOrderSlice = createSlice({
  name: 'sellerOrders',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // 獲取列表
      .addCase(fetchSellerOrders.pending, state => {
        state.status = 'loading'
      })
      .addCase(fetchSellerOrders.fulfilled, (state, action) => {
        state.status = 'succeeded'
        const { content, ...pageInfo } = action.payload
        state.orders = content
        state.pageInfo = pageInfo
      })
      .addCase(fetchSellerOrders.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      // 更新狀態
      .addCase(updateSellerOrderStatus.pending, state => {
        // 暫時不改變主狀態，避免頁面閃爍
        state.error = null
      })
      .addCase(updateSellerOrderStatus.fulfilled, (state, action) => {
        // 更新列表中該訂單的狀態
        const updatedOrder = action.payload
        const index = state.orders.findIndex(o => o.orderId === updatedOrder.id)
        if (index !== -1) {
          // 只更新狀態，保持 DTO 結構
          state.orders[index].status = updatedOrder.status
        }
      })
      .addCase(updateSellerOrderStatus.rejected, (state, action) => {
        // state.status = 'failed'; // 不改變列表狀態，只顯示錯誤
        state.error = action.payload // 將錯誤顯示出來
      })
  }
})

export default sellerOrderSlice.reducer
