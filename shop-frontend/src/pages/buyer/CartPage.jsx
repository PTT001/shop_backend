import React, { useEffect, useState } from 'react' // 1. 引入 useState
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchCart,
  selectCart,
  updateCartItemQuantity,
  removeFromCart
} from '../../store/slices/cartSlice'
// 2. 引入 order action 和 navigate
import { createOrder, selectOrderError } from '../../store/slices/orderSlice'
import { useNavigate } from 'react-router-dom'

import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import { Link } from 'react-router-dom'
import { Trash2, Plus, Minus } from 'lucide-react'

// 輔助函數：格式化貨幣
const formatCurrency = amount => {
  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0
  }).format(amount)
}

export default function CartPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate() // 3. 獲取 navigate
  const { items, totalAmount, totalItems, status } = useSelector(selectCart)

  // 4. 監聽 order 狀態
  const orderError = useSelector(selectOrderError)
  const [isCheckingOut, setIsCheckingOut] = useState(false) // 處理結帳按鈕

  // (現有的 useEffect)
  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchCart())
    }
  }, [status, dispatch])

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity >= 1) {
      dispatch(updateCartItemQuantity({ productId, quantity: newQuantity }))
    } else if (newQuantity === 0) {
      handleRemove(productId)
    }
  }

  const handleRemove = productId => {
    dispatch(removeFromCart(productId))
  }

  // 5. (新) 結帳處理
  const handleCheckout = async () => {
    if (items.length === 0) return

    setIsCheckingOut(true)

    // 將購物車項目轉換為 API 需要的格式
    const orderItemsRequest = items.map(item => ({
      productId: item.productId,
      quantity: item.quantity
    }))

    try {
      // 呼叫 createOrder thunk
      const resultAction = await dispatch(
        createOrder({ items: orderItemsRequest })
      )

      // unwrap() 會在 thunk 成功時返回 payload，失敗時拋出錯誤
      const newOrder = resultAction.unwrap()

      // 成功！
      // cartSlice 會自動清空 (因為我們在 cartSlice 中監聽了 createOrder.fulfilled)
      // 導航到成功頁面
      navigate(`/order/success/${newOrder.id}`)
    } catch (err) {
      // 失敗 (例如：庫存不足)
      // orderSlice 已經儲存了錯誤，我們可以在這裡顯示它
      // (err.message 就是我們在 thunk 的 rejectWithValue 中傳遞的錯誤)
      console.error('Checkout failed:', err)
      // 錯誤訊息會由下面的 'orderError' 顯示
    } finally {
      setIsCheckingOut(false)
    }
  }

  // (現有的 loading / empty check)
  if (status === 'loading' && items.length === 0) {
    return <Loading />
  }
  if (items.length === 0) {
    // (保持不變)
    return (
      <div className="text-center py-20">
        <h1 className="text-3xl font-bold mb-4">您的購物車是空的</h1>
        <Link to="/" className="text-lg text-indigo-600 hover:underline">
          繼續購物
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      {/* 左側：商品列表 */}
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-3xl font-bold mb-6">
          購物車 ({totalItems} 件商品)
        </h1>

        {/* 6. (新) 顯示下單錯誤 (例如庫存不足) */}
        {orderError && <ErrorMessage message={orderError} />}

        {items.map(item => (
          // (現有的 item 渲染)
          <div
            key={item.id}
            className="flex items-center bg-white shadow rounded-lg p-4"
          >
            <img
              src={item.productImageUrl}
              alt={item.productName}
              className="w-24 h-24 object-cover rounded-md"
            />
            <div className="flex-grow ml-4">
              <h2 className="text-lg font-semibold">{item.productName}</h2>
              <p className="text-gray-600">{formatCurrency(item.price)}</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() =>
                  handleQuantityChange(item.productId, item.quantity - 1)
                }
                className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span>{item.quantity}</span>
              <button
                onClick={() =>
                  handleQuantityChange(item.productId, item.quantity + 1)
                }
                className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="w-32 text-right font-semibold text-lg ml-4">
              {formatCurrency(item.price * item.quantity)}
            </div>
            <button
              onClick={() => handleRemove(item.productId)}
              className="ml-4 text-red-500 hover:text-red-700"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>

      {/* 右側：訂單總結 */}
      <div className="lg:col-span-1">
        <div className="bg-white shadow rounded-lg p-6 sticky top-24">
          <h2 className="text-2xl font-bold mb-6">訂單總結</h2>
          {/* (現有的總結) */}
          <div className="flex justify-between mb-4 text-lg">
            <span>商品總計 ({totalItems} 件)</span>
            <span className="font-semibold">{formatCurrency(totalAmount)}</span>
          </div>
          <div className="flex justify-between mb-4 text-lg">
            <span>運費</span>
            <span className="font-semibold">免運費</span>
          </div>
          <hr className="my-4" />
          <div className="flex justify-between mb-6 text-2xl font-bold">
            <span>總金額</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>

          {/* 7. (更新) 結帳按鈕 */}
          <button
            onClick={handleCheckout}
            disabled={isCheckingOut || status === 'loading'}
            className="w-full py-3 px-4 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400"
          >
            {isCheckingOut ? '訂單建立中...' : '前往結帳'}
          </button>
        </div>
      </div>
    </div>
  )
}
