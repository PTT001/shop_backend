import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// 1. Async Thunk (用於建立訂單)
export const createOrder = createAsyncThunk(
  'order/createOrder',
  async (createOrderRequest, { rejectWithValue }) => {
    // createOrderRequest 格式: { items: [{ productId, quantity }, ...] }
    try {
      const response = await api.post('/orders', createOrderRequest)
      // 後端返回完整的 Order 物件
      return response.data.data
    } catch (error) {
      // 這將捕獲來自後端的錯誤，例如 "庫存不足" (InsufficientStockException)
      return rejectWithValue(error.message || 'Failed to create order')
    }
  }
)

// 2. Slice
const initialState = {
  currentOrder: null, // 儲存剛剛建立的訂單
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
}

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    // 允許手動清除當前訂單 (例如離開成功頁面時)
    clearCurrentOrder(state) {
      state.currentOrder = null
      state.status = 'idle'
      state.error = null
    }
  },
  extraReducers: builder => {
    builder
      .addCase(createOrder.pending, state => {
        state.status = 'loading'
        state.currentOrder = null
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.currentOrder = action.payload // 儲存成功的訂單
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload // 儲存錯誤訊息 (例如 "庫存不足")
      })
  }
})

export const { clearCurrentOrder } = orderSlice.actions

export default orderSlice.reducer

// 3. Selectors
export const selectOrderStatus = state => state.order.status
export const selectOrderError = state => state.order.error
export const selectCurrentOrder = state => state.order.currentOrder
