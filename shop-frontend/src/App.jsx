import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

// --- 通用組件 ---
import Header from './components/common/Header'

// --- 認證頁面 ---
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// --- 買家頁面 ---
import HomePage from './pages/buyer/HomePage'
import ProductDetailPage from './pages/buyer/ProductDetailPage'
import CartPage from './pages/buyer/CartPage'
import OrderSuccessPage from './pages/buyer/OrderSuccessPage'

// --- 賣家組件和頁面 ---
import SellerRoute from './components/common/SellerRoute'
import SellerLayout from './components/seller/SellerLayout'
import SellerDashboardPage from './pages/seller/SellerDashboardPage'
import SellerProductPage from './pages/seller/SellerProductPage'
import SellerOrderPage from './pages/seller/SellerOrderPage'
import SellerProductFormPage from './pages/seller/SellerProductFormPage' // 賣家商品表單

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Routes>
          {/* =======================
              公開 & 認證路由
             ======================= */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* =======================
              買家路由
             ======================= */}
          <Route path="/" element={<HomePage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route
            path="/order/success/:orderId"
            element={<OrderSuccessPage />}
          />

          {/* =======================
              賣家路由 (受保護)
             ======================= */}
          <Route element={<SellerRoute />}>
            {' '}
            {/* 1. 使用路由守衛 */}
            <Route path="/seller" element={<SellerLayout />}>
              {' '}
              {/* 2. 使用賣家專用佈局 */}
              {/* 3. 賣家子路由 */}
              <Route path="dashboard" element={<SellerDashboardPage />} />
              <Route path="products" element={<SellerProductPage />} />
              <Route path="products/new" element={<SellerProductFormPage />} />
              <Route
                path="products/edit/:productId"
                element={<SellerProductFormPage />}
              />
              <Route path="orders" element={<SellerOrderPage />} />
              {/* 訪問 /seller 時, 預設導向到儀表板 */}
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>
          </Route>

          {/* =======================
              404 Not Found
             ======================= */}
          <Route
            path="*"
            element={
              <div className="text-center py-20">
                <h1 className="text-4xl font-bold">404</h1>
                <p className="text-lg text-gray-600">找不到此頁面</p>
              </div>
            }
          />
        </Routes>
      </main>
      {/* 未來可以在此處加入 <Footer /> 組件
       */}
    </div>
  )
}

export default App
