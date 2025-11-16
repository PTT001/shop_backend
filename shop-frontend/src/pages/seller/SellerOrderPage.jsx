import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchSellerOrders,
  updateSellerOrderStatus
} from '../../store/slices/sellerOrderSlice'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import { formatCurrency, formatDate } from '../../utils/formatters' // 引入格式化工具
import { Check, Truck } from 'lucide-react'

// 狀態標籤
const StatusBadge = ({ status }) => {
  const statusMap = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PAID: 'bg-blue-100 text-blue-800',
    SHIPPING: 'bg-indigo-100 text-indigo-800',
    COMPLETED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-gray-100 text-gray-800'
  }
  return (
    <span
      className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
        statusMap[status] || 'bg-gray-100'
      }`}
    >
      {status}
    </span>
  )
}

// 彈出確認框
const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl">
        <h3 className="text-lg font-bold mb-4">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end space-x-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            確認
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SellerOrderPage() {
  const dispatch = useDispatch()
  const { orders, pageInfo, status, error } = useSelector(
    state => state.sellerOrders
  )

  // Modal 狀態
  const [modalState, setModalState] = useState({
    isOpen: false,
    orderId: null,
    newStatus: null
  })

  useEffect(() => {
    dispatch(fetchSellerOrders({ page: 0, size: 10 }))
  }, [dispatch])

  const handleUpdateClick = (orderId, newStatus) => {
    setModalState({
      isOpen: true,
      orderId: orderId,
      newStatus: newStatus
    })
  }

  const handleConfirmUpdate = () => {
    const { orderId, newStatus } = modalState
    if (orderId && newStatus) {
      dispatch(updateSellerOrderStatus({ orderId, status: newStatus }))
    }
    handleCancelUpdate()
  }

  const handleCancelUpdate = () => {
    setModalState({ isOpen: false, orderId: null, newStatus: null })
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      <ConfirmationModal
        isOpen={modalState.isOpen}
        title="確認更新狀態"
        message={`您確定要將訂單狀態更新為 ${modalState.newStatus} 嗎？`}
        onConfirm={handleConfirmUpdate}
        onCancel={handleCancelUpdate}
      />

      <h1 className="text-3xl font-bold mb-6">訂單管理</h1>

      {status === 'failed' && <ErrorMessage message={error} />}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                訂單編號
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                日期
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                買家
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                我的商品
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                我的總額
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                狀態
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {status === 'loading' && (
              <tr>
                <td colSpan="7">
                  <Loading />
                </td>
              </tr>
            )}

            {status === 'succeeded' && orders.length === 0 && (
              <tr>
                <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                  沒有任何訂單
                </td>
              </tr>
            )}

            {status === 'succeeded' &&
              orders.map(order => (
                <tr key={order.orderId}>
                  <td
                    className="px-6 py-4 text-sm font-medium text-gray-900"
                    title={order.orderNumber}
                  >
                    {order.orderNumber.substring(0, 8)}...
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {order.buyerUsername}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {order.itemsForSeller.map(item => (
                      <div key={item.productId}>
                        {item.productName} x {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold">
                    {formatCurrency(order.totalAmountForSeller)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                    {/* 狀態操作按鈕 */}
                    {order.status === 'PAID' && (
                      <button
                        onClick={() =>
                          handleUpdateClick(order.orderId, 'SHIPPING')
                        }
                        className="p-2 bg-indigo-100 text-indigo-700 rounded-full hover:bg-indigo-200"
                        title="標記為配送中"
                      >
                        <Truck className="w-4 h-4" />
                      </button>
                    )}
                    {order.status === 'SHIPPING' && (
                      <button
                        onClick={() =>
                          handleUpdateClick(order.orderId, 'COMPLETED')
                        }
                        className="p-2 bg-green-100 text-green-700 rounded-full hover:bg-green-200"
                        title="標記為已完成"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {/* (未來可在此處加入分頁組件) */}
    </div>
  )
}
