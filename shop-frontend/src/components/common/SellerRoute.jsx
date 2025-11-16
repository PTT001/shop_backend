import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { selectIsAuthenticated, selectUser } from '../../store/slices/authSlice'

export default function SellerRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectUser)
  const location = useLocation()

  if (!isAuthenticated) {
    // 未登入，導向登入頁，並記住他們想去的地方
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (user.role !== 'SELLER') {
    // 已登入，但不是賣家，導向首頁
    return <Navigate to="/" replace />
  }

  // 已登入且是賣家，顯示子路由 (Outlet)
  return <Outlet />
}
