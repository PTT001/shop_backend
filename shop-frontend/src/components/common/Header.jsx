import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { selectIsAuthenticated, selectUser } from '../../store/slices/authSlice'
import { logout } from '../../store/slices/authSlice'
import { LogIn, LogOut, ShoppingCart, User, Wrench } from 'lucide-react'

export default function Header() {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectUser)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-indigo-600">
          ShopInventory
        </Link>

        <div className="flex items-center space-x-6">
          {isAuthenticated ? (
            <>
              <span className="text-gray-700">
                歡迎, {user?.username} ({user?.role})
              </span>

              {user?.role === 'SELLER' && (
                <Link
                  to="/seller/dashboard"
                  className="text-gray-600 hover:text-indigo-600 flex items-center"
                >
                  <Wrench className="w-5 h-5 mr-1" />
                  賣家中心
                </Link>
              )}

              {user?.role === 'BUYER' && (
                <Link
                  to="/cart"
                  className="text-gray-600 hover:text-indigo-600"
                >
                  <ShoppingCart className="w-6 h-6" />
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="flex items-center text-gray-600 hover:text-indigo-600"
              >
                <LogOut className="w-5 h-5 mr-1" />
                登出
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="flex items-center text-gray-600 hover:text-indigo-600"
              >
                <LogIn className="w-5 h-5 mr-1" />
                登入
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                註冊
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
