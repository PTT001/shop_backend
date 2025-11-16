import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import productReducer from './slices/productSlice'
import cartReducer from './slices/cartSlice'
import orderReducer from './slices/orderSlice'
import dashboardReducer from './slices/dashboardSlice'
import sellerProductReducer from './slices/sellerProductSlice'
import sellerOrderReducer from './slices/sellerOrderSlice' // 1. 引入

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer, // 買家/公開商品
    cart: cartReducer,
    order: orderReducer,
    dashboard: dashboardReducer, // 賣家儀表板
    sellerProducts: sellerProductReducer, // 賣家商品管理
    sellerOrders: sellerOrderReducer // 2. 加入 (賣家訂單)
  }
})
