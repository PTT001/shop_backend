import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// 1. 建立 Async Thunk (用於獲取公開商品列表)
export const fetchPublicProducts = createAsyncThunk(
  'products/fetchPublic',
  async (pageable, { rejectWithValue }) => {
    try {
      // pageable 是一個物件，例如 { page: 0, size: 10 }
      const params = new URLSearchParams(pageable)
      const response = await api.get(`/products/public?${params.toString()}`)
      return response.data.data // 返回 Page<ProductDto> 物件
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch products')
    }
  }
)

// 2. 建立 Async Thunk (用於獲取單一商品詳情)
export const fetchProductById = createAsyncThunk(
  'products/fetchById',
  async (productId, { rejectWithValue }) => {
    try {
      // 假設後端有一個 /api/products/public/:id 的端點
      // (我們需要在第4輪的 ProductController 補上這個 public 端點)
      // 暫時我們先假設它存在
      const response = await api.get(`/products/public/${productId}`)
      return response.data.data // 返回 ProductDto 物件
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch product detail')
    }
  }
)

const initialState = {
  // 列表狀態
  products: [],
  pageInfo: {
    totalPages: 0,
    totalElements: 0,
    number: 0, // current page
    size: 10
  },
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,

  // 詳情頁狀態
  currentProduct: null,
  currentStatus: 'idle',
  currentError: null
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // 處理商品列表
      .addCase(fetchPublicProducts.pending, state => {
        state.status = 'loading'
      })
      .addCase(fetchPublicProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        const { content, ...pageInfo } = action.payload
        state.products = content
        state.pageInfo = pageInfo
      })
      .addCase(fetchPublicProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })

      // 處理商品詳情
      .addCase(fetchProductById.pending, state => {
        state.currentStatus = 'loading'
        state.currentProduct = null
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.currentStatus = 'succeeded'
        state.currentProduct = action.payload
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.currentStatus = 'failed'
        state.currentError = action.payload
      })
  }
})

export default productSlice.reducer

// Selectors
export const selectAllProducts = state => state.products.products
export const selectProductsStoreStatus = state => state.products.status
export const selectProductsError = state => state.products.error
export const selectPageInfo = state => state.products.pageInfo

export const selectCurrentProduct = state => state.products.currentProduct
export const selectCurrentProductStatus = state => state.products.currentStatus
