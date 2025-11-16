import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createSellerProduct,
  fetchSellerProductById,
  updateSellerProduct,
  resetCurrentProduct
} from '../../store/slices/sellerProductSlice'
import Loading from '../../components/common/Loading'

// 驗證 Schema (匹配後端 DTO)
// (使用 z.coerce.number() 來強制將表單的 string 轉為 number)
const productSchema = z.object({
  name: z.string().min(1, { message: '商品名稱不可為空' }),
  description: z.string().optional(),
  price: z.coerce.number().min(0, { message: '價格不可為負數' }),
  stockQuantity: z.coerce
    .number()
    .int()
    .min(0, { message: '庫存必須為正整數' }),
  category: z.string().optional()
})

export default function SellerProductFormPage() {
  const { productId } = useParams()
  const isEditMode = !!productId

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { currentProduct, formStatus, formError } = useSelector(
    state => state.sellerProducts
  )

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm({
    resolver: zodResolver(productSchema)
  })

  // 1. 載入資料 (如果是編輯模式)
  useEffect(() => {
    if (isEditMode) {
      dispatch(fetchSellerProductById(productId))
    }

    // 2. 清理 (當組件卸載時)
    return () => {
      dispatch(resetCurrentProduct())
    }
  }, [productId, isEditMode, dispatch])

  // 3. 當 Redux 狀態更新時，填充表單
  useEffect(() => {
    if (isEditMode && currentProduct) {
      reset(currentProduct)
    }
  }, [currentProduct, isEditMode, reset])

  // 4. 提交表單
  const onSubmit = async data => {
    try {
      if (isEditMode) {
        await dispatch(
          updateSellerProduct({ productId, productData: data })
        ).unwrap()
        // (可選) 顯示 "更新成功" toast
      } else {
        await dispatch(createSellerProduct(data)).unwrap()
        // (可選) 顯示 "建立成功" toast
      }
      navigate('/seller/products') // 成功後返回列表
    } catch (err) {
      // 錯誤已由 formError 儲存
      console.error(err)
    }
  }

  if (isEditMode && formStatus === 'loading') {
    return <Loading />
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-md max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">
        {isEditMode ? '編輯商品' : '新增商品'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* 表單錯誤 */}
        {formStatus === 'failed' && (
          <div className="p-3 bg-red-100 text-red-700 rounded-md">
            {formError}
          </div>
        )}

        {/* 商品名稱 */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            商品名稱
          </label>
          <input
            {...register('name')}
            className={`mt-1 block w-full px-3 py-2 border rounded-md ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        {/* 商品描述 */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            商品描述
          </label>
          <textarea
            {...register('description')}
            rows="4"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        {/* 價格 */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            價格
          </label>
          <input
            type="number"
            step="0.01"
            {...register('price')}
            className={`mt-1 block w-full px-3 py-2 border rounded-md ${
              errors.price ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
          )}
        </div>

        {/* 庫存 */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            庫存數量
          </label>
          <input
            type="number"
            {...register('stockQuantity')}
            className={`mt-1 block w-full px-3 py-2 border rounded-md ${
              errors.stockQuantity ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.stockQuantity && (
            <p className="mt-1 text-sm text-red-600">
              {errors.stockQuantity.message}
            </p>
          )}
        </div>

        {/* 分類 */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            分類
          </label>
          <input
            {...register('category')}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        {/* 提交按鈕 */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => navigate('/seller/products')}
            className="px-4 py-2 mr-3 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={isSubmitting || formStatus === 'loading'}
            className="px-6 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400"
          >
            {isSubmitting ? '儲存中...' : '儲存商品'}
          </button>
        </div>
      </form>
    </div>
  )
}
