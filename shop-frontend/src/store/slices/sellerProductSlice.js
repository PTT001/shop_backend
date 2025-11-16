import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// --- Async Thunks ---
export const fetchSellerProducts = createAsyncThunk(
  'sellerProducts/fetchList',
  async (pageable = { page: 0, size: 10 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams(pageable)
      const response = await api.get(`/products/seller/my?${params.toString()}`)
      return response.data.data // Page<ProductDto>
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch products')
    }
  }
)

export const fetchSellerProductById = createAsyncThunk(
  'sellerProducts/fetchById',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/products/seller/${productId}`)
      return response.data.data // ProductDto
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch product')
    }
  }
)

export const createSellerProduct = createAsyncThunk(
  'sellerProducts/create',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await api.post('/products/seller', productData)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create product')
    }
  }
)

export const updateSellerProduct = createAsyncThunk(
  'sellerProducts/update',
  async ({ productId, productData }, { rejectWithValue }) => {
    try {
      const response = await api.put(
        `/products/seller/${productId}`,
        productData
      )
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update product')
    }
  }
)

export const deleteSellerProduct = createAsyncThunk(
  'sellerProducts/delete',
  async (productId, { rejectWithValue }) => {
    try {
      await api.delete(`/products/seller/${productId}`)
      return productId // 成功時返回 ID，以便在 Reducer 中移除
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete product')
    }
  }
)

// --- Slice ---
const initialState = {
  products: [],
  pageInfo: { totalPages: 0, number: 0, size: 10 },
  currentProduct: null, // 用於編輯表單
  listStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  listError: null,
  formStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  formError: null
}

const sellerProductSlice = createSlice({
  name: 'sellerProducts',
  initialState,
  reducers: {
    // 當離開表單頁面時，清除 currentProduct
    resetCurrentProduct(state) {
      state.currentProduct = null
      state.formStatus = 'idle'
      state.formError = null
    }
  },
  extraReducers: builder => {
    builder
      // 獲取列表
      .addCase(fetchSellerProducts.pending, state => {
        state.listStatus = 'loading'
      })
      .addCase(fetchSellerProducts.fulfilled, (state, action) => {
        state.listStatus = 'succeeded'
        const { content, ...pageInfo } = action.payload
        state.products = content
        state.pageInfo = pageInfo
      })
      .addCase(fetchSellerProducts.rejected, (state, action) => {
        state.listStatus = 'failed'
        state.listError = action.payload
      })
      // 獲取單一商品 (用於編輯)
      .addCase(fetchSellerProductById.pending, state => {
        state.formStatus = 'loading'
        state.currentProduct = null
      })
      .addCase(fetchSellerProductById.fulfilled, (state, action) => {
        state.formStatus = 'succeeded'
        state.currentProduct = action.payload
      })
      .addCase(fetchSellerProductById.rejected, (state, action) => {
        state.formStatus = 'failed'
        state.formError = action.payload
      })
      // 建立商品
      .addCase(createSellerProduct.pending, state => {
        state.formStatus = 'loading'
        state.formError = null
      })
      .addCase(createSellerProduct.fulfilled, state => {
        state.formStatus = 'succeeded'
        // 我們不在這裡更新列表，而是在成功後導航回列表頁並觸發刷新
      })
      .addCase(createSellerProduct.rejected, (state, action) => {
        state.formStatus = 'failed'
        state.formError = action.payload
      })
      // 更新商品
      .addCase(updateSellerProduct.pending, state => {
        state.formStatus = 'loading'
        state.formError = null
      })
      .addCase(updateSellerProduct.fulfilled, state => {
        state.formStatus = 'succeeded'
        state.currentProduct = null
      })
      .addCase(updateSellerProduct.rejected, (state, action) => {
        state.formStatus = 'failed'
        state.formError = action.payload
      })
      // 刪除商品
      .addCase(deleteSellerProduct.pending, state => {
        state.listStatus = 'loading' // 顯示加載
      })
      .addCase(deleteSellerProduct.fulfilled, (state, action) => {
        state.listStatus = 'succeeded'
        // 為了即時反饋，從本地 state 中移除
        state.products = state.products.filter(p => p.id !== action.payload)
      })
      .addCase(deleteSellerProduct.rejected, (state, action) => {
        state.listStatus = 'failed'
        state.listError = action.payload
      })
  }
})

export const { resetCurrentProduct } = sellerProductSlice.actions
export default sellerProductSlice.reducer
