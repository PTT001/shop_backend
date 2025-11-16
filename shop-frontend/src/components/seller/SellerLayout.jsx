import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Package, ListOrdered } from 'lucide-react'

// NavLink 的 CSS
const getLinkClass = ({ isActive }) => {
  return isActive
    ? 'flex items-center px-4 py-3 bg-indigo-100 text-indigo-700 rounded-lg'
    : 'flex items-center px-4 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-lg'
}

export default function SellerLayout() {
  return (
    <div className="flex">
      {/* 側邊欄 */}
      <aside className="w-64 bg-white shadow-md rounded-lg p-4 sticky top-24 self-start">
        <nav className="space-y-2">
          <NavLink to="/seller/dashboard" className={getLinkClass}>
            <LayoutDashboard className="w-5 h-5 mr-3" />
            儀表板
          </NavLink>
          <NavLink to="/seller/products" className={getLinkClass}>
            <Package className="w-5 h-5 mr-3" />
            商品管理
          </NavLink>
          <NavLink to="/seller/orders" className={getLinkClass}>
            <ListOrdered className="w-5 h-5 mr-3" />
            訂單管理
          </NavLink>
        </nav>
      </aside>

      {/* 主內容區 */}
      <div className="flex-1 ml-8">
        <Outlet /> {/* 子路由 (儀表板, 商品, 訂單) 會顯示在這裡 */}
      </div>
    </div>
  )
}
