import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchPublicProducts,
  selectAllProducts,
  selectProductsStoreStatus,
  selectProductsError
} from '../../store/slices/productSlice'
import ProductCard from './ProductCard'
import Loading from '../common/Loading'
import ErrorMessage from '../common/ErrorMessage'

export default function ProductList() {
  const dispatch = useDispatch()
  const products = useSelector(selectAllProducts)
  const status = useSelector(selectProductsStoreStatus)
  const error = useSelector(selectProductsError)

  useEffect(() => {
    // 僅在 'idle' 狀態時才去獲取資料，避免重複獲取
    if (status === 'idle') {
      dispatch(fetchPublicProducts({ page: 0, size: 12 }))
    }
  }, [status, dispatch])

  let content

  if (status === 'loading') {
    content = <Loading />
  } else if (status === 'succeeded') {
    if (products.length === 0) {
      content = <div className="text-center text-gray-500">目前沒有商品</div>
    } else {
      content = (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )
    }
  } else if (status === 'failed') {
    content = <ErrorMessage message={error} />
  }

  return (
    <div className="container mx-auto">
      {content}
      {/* 之後這裡可以加上分頁組件 */}
    </div>
  )
}
