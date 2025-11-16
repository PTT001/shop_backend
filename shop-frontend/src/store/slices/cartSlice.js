import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'
// 引入 orderSlice 的 action
import { createOrder } from './orderSlice'

// --- 1. Async Thunks (保持不變) ---
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/cart')
      return response.data.data // CartDto
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch cart')
    }
  }
)

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity }, { dispatch, rejectWithValue }) => {
    try {
      const response = await api.post('/cart/add', { productId, quantity })
      return response.data.data // CartDto
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to add item')
    }
  }
)

export const updateCartItemQuantity = createAsyncThunk(
  'cart/updateQuantity',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/cart/update/${productId}`, { quantity })
      return response.data.data // CartDto
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update quantity')
    }
  }
)

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/cart/remove/${productId}`)
      return response.data.data // CartDto
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to remove item')
    }
  }
)

// --- 2. Slice ---
const initialState = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {},
  // 處理所有 Thunks 的通用狀態
  extraReducers: builder => {
    builder
      // --- (修正) 1. 特定的 .addCase 必須在最前面 ---
      .addCase(createOrder.fulfilled, state => {
        // 當訂單建立成功時，自動清空購物車
        state.items = initialState.items
        state.totalAmount = initialState.totalAmount
        state.totalItems = initialState.totalItems
        state.status = 'idle'
        state.error = null
      })

      // --- 2. 通用的 .addMatcher 必須在後面 ---
      .addMatcher(
        action =>
          action.type.startsWith('cart/') && action.type.endsWith('/pending'),
        state => {
          state.status = 'loading'
        }
      )
      .addMatcher(
        action =>
          action.type.startsWith('cart/') && action.type.endsWith('/fulfilled'),
        (state, action) => {
          state.status = 'succeeded'
          state.items = action.payload.items
          state.totalAmount = action.payload.totalAmount
          state.totalItems = action.payload.totalItems
          state.error = null
        }
      )
      .addMatcher(
        action =>
          action.type.startsWith('cart/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.status = 'failed'
          state.error = action.payload
        }
      )
  }
})

export default cartSlice.reducer

// --- 3. Selectors (保持不變) ---
export const selectCart = state => state.cart
export const selectCartTotalItems = state => state.cart.totalItems
