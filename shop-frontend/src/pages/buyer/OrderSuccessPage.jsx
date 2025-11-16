import React, { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  selectCurrentOrder,
  clearCurrentOrder
} from '../../store/slices/orderSlice'
import { CheckCircle } from 'lucide-react'

// 輔助函數：格式化貨幣
const formatCurrency = amount => {
  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0
  }).format(amount)
}

export default function OrderSuccessPage() {
  const { orderId } = useParams()
  const dispatch = useDispatch()

  // 嘗試從 Redux 獲取剛建立的訂單 (如果用戶是導航過來的)
  const order = useSelector(selectCurrentOrder)

  useEffect(() => {
    // 進入此頁面表示訂單已完成，但當用戶離開時，我們應清除 Redux 中的 currentOrder
    return () => {
      dispatch(clearCurrentOrder())
    }
  }, [dispatch])

  // 如果用戶是F5刷新頁面 (Redux 狀態丟失)，我們只顯示 orderId
  if (!order) {
    return (
      <div className="text-center py-20 px-6 bg-white shadow-lg rounded-lg max-w-2xl mx-auto">
        <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          訂單建立成功！
        </h1>
        <p className="text-lg text-gray-700 mb-2">
          您的訂單（編號：{orderId}）已成功建立。
        </p>
        <p className="text-gray-600 mb-8">
          由於您重新整理了頁面，詳細資訊無法顯示。您可以在「我的訂單」中查看。
        </p>
        <Link
          to="/"
          className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
        >
          返回首頁
        </Link>
      </div>
    )
  }

  // 如果 Redux 中有訂單資訊，顯示完整詳情
  return (
    <div className="text-center py-20 px-6 bg-white shadow-lg rounded-lg max-w-2xl mx-auto">
      <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6" />
      <h1 className="text-3xl font-bold text-gray-900 mb-4">感謝您的訂購！</h1>
      <p className="text-lg text-gray-700 mb-2">
        您的訂單（編號：{order.orderNumber}）已成功建立。
      </p>
      <p className="text-gray-600 mb-8">
        狀態：{order.status} (15分鐘內未付款將自動取消)
      </p>

      <div className="text-left bg-gray-50 p-6 rounded-lg mb-8">
        <h3 className="text-xl font-semibold mb-4">訂單摘要</h3>
        {order.orderItems.map(item => (
          <div key={item.id} className="flex justify-between py-2 border-b">
            <span className="text-gray-700">
              {item.productName} x {item.quantity}
            </span>
            <span className="text-gray-900">
              {formatCurrency(item.price * item.quantity)}
            </span>
          </div>
        ))}
        <div className="flex justify-between pt-4 text-xl font-bold">
          <span>總金額</span>
          <span>{formatCurrency(order.totalAmount)}</span>
        </div>
      </div>

      <Link
        to="/"
        className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
      >
        返回首頁
      </Link>
    </div>
  )
}
