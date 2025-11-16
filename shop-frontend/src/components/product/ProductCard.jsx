import React from 'react'
import { Link } from 'react-router-dom'
import { DollarSign, Package } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { addToCart } from '../../store/slices/cartSlice'

// 輔助函數：格式化貨幣
const formatCurrency = amount => {
  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0
  }).format(amount)
}

export default function ProductCard({ product }) {
  const dispatch = useDispatch()

  // 暫時的圖片
  const placeholderImage = `https://picsum.photos/seed/${product.id}/400/300`

  const handleAddToCart = () => {
    if (product.stockQuantity > 0) {
      dispatch(addToCart({ productId: product.id, quantity: 1 }))
        .unwrap()
        .then(() => {
          console.log(`${product.name} added to cart!`)
          // 這裡可以加一個 "Toast" 通知
          // (例如: toast.success('已加入購物車'))
        })
        .catch(err => {
          console.error('Failed to add to cart:', err)
          // 顯示錯誤通知
          // (例如: toast.error(err.message))
        })
    }
  }

  return (
    <div className="border rounded-lg shadow-lg overflow-hidden flex flex-col transition-transform duration-300 hover:scale-105">
      <Link to={`/product/${product.id}`} className="block">
        <img
          src={placeholderImage}
          alt={product.name}
          className="w-full h-48 object-cover"
        />
      </Link>

      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 truncate">
          <Link to={`/product/${product.id}`} className="hover:text-indigo-600">
            {product.name}
          </Link>
        </h3>

        <p className="text-sm text-gray-500 mb-4 flex-grow">
          {product.category || '未分類'}
        </p>

        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center text-lg font-bold text-indigo-600">
            <DollarSign className="w-5 h-5 mr-1" />
            {formatCurrency(product.price)}
          </div>
          <div
            className={`flex items-center text-sm ${
              product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            <Package className="w-4 h-4 mr-1" />
            {product.stockQuantity > 0
              ? `庫存: ${product.stockQuantity}`
              : '已售罄'}
          </div>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={product.stockQuantity === 0}
          className="w-full px-4 py-2 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          加入購物車
        </button>
      </div>
    </div>
  )
}
