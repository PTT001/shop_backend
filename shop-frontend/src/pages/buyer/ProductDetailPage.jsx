import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchProductById,
  selectCurrentProduct,
  selectCurrentProductStatus
} from '../../store/slices/productSlice'
import { addToCart } from '../../store/slices/cartSlice'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import { DollarSign, Package } from 'lucide-react'

// 輔助函數：格式化貨幣
const formatCurrency = amount => {
  if (amount === null || amount === undefined) return ''
  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0
  }).format(amount)
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const product = useSelector(selectCurrentProduct)
  const status = useSelector(selectCurrentProductStatus)
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id))
    }
  }, [id, dispatch])

  const handleQuantityChange = e => {
    let value = parseInt(e.target.value, 10)
    if (isNaN(value) || value < 1) {
      value = 1
    } else if (product && value > product.stockQuantity) {
      value = product.stockQuantity
    }
    setQuantity(value)
  }

  const handleAddToCart = () => {
    if (product && product.stockQuantity > 0 && quantity > 0) {
      setIsAdding(true)
      dispatch(addToCart({ productId: product.id, quantity: quantity }))
        .unwrap()
        .then(() => {
          console.log('Added!')
          // 顯示成功 Toast
        })
        .catch(err => {
          console.error('Failed to add to cart:', err)
          // 顯示錯誤 Toast
        })
        .finally(() => setIsAdding(false))
    }
  }

  if (status === 'loading' || status === 'idle') {
    return <Loading />
  }

  if (status === 'failed' || !product) {
    return <ErrorMessage message="無法載入商品詳情" />
  }

  const placeholderImage = `https://picsum.photos/seed/${product.id}/800/600`

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* 商品圖片 */}
        <div>
          <img
            src={placeholderImage}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* 商品資訊 */}
        <div className="p-8 flex flex-col justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {product.name}
            </h1>
            <p className="text-gray-500 text-lg mb-6">{product.category}</p>
            <p className="text-gray-700 text-base mb-6">
              {product.description || '此商品沒有詳細描述。'}
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-center text-4xl font-extrabold text-indigo-600">
              <DollarSign className="w-9 h-9 mr-2" />
              {formatCurrency(product.price)}
            </div>

            <div
              className={`flex items-center text-lg ${
                product.stockQuantity > 0 ? 'text-green-700' : 'text-red-700'
              }`}
            >
              <Package className="w-6 h-6 mr-2" />
              {product.stockQuantity > 0
                ? `庫存尚有 ${product.stockQuantity} 件`
                : '商品已售罄'}
            </div>

            <div className="flex items-center space-x-4">
              <input
                type="number"
                value={quantity}
                onChange={handleQuantityChange}
                min="1"
                max={product.stockQuantity}
                className="w-20 px-3 py-2 border border-gray-300 rounded-md"
                disabled={product.stockQuantity === 0}
              />
              <button
                onClick={handleAddToCart}
                disabled={product.stockQuantity === 0 || isAdding}
                className="flex-1 px-6 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
              >
                {isAdding ? '加入中...' : '加入購物車'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
