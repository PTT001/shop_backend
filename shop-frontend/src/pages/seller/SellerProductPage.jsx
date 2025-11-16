import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import {
  fetchSellerProducts,
  deleteSellerProduct
} from '../../store/slices/sellerProductSlice'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import { Plus, Edit, Trash2 } from 'lucide-react'
// 輔助函數
import { formatCurrency } from '../../utils/formatters'

// 簡易刪除確認 (您也可以換成一個更漂亮的 Modal 組件)
const SimpleDeleteConfirmation = ({ onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
    <div className="bg-white p-6 rounded-lg shadow-xl">
      <h3 className="text-lg font-bold mb-4">確認刪除</h3>
      <p className="text-gray-600 mb-6">
        您確定要刪除這個商品嗎？此操作無法復原。
      </p>
      <div className="flex justify-end space-x-4">
        <button
          onClick={onCancel}
          className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
        >
          取消
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          確認刪除
        </button>
      </div>
    </div>
  </div>
)

export default function SellerProductPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { products, pageInfo, listStatus, listError } = useSelector(
    state => state.sellerProducts
  )

  // 刪除 Modal 狀態
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  useEffect(() => {
    // 進入頁面時獲取第一頁資料
    dispatch(fetchSellerProducts({ page: 0, size: 10 }))
  }, [dispatch])

  const handleDeleteClick = product => {
    setProductToDelete(product)
    setIsModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (productToDelete) {
      try {
        await dispatch(deleteSellerProduct(productToDelete.id)).unwrap()
        // (可選) 顯示 "刪除成功" toast
      } catch (err) {
        // 錯誤已由 listError 處理
        console.error(err)
      } finally {
        setIsModalOpen(false)
        setProductToDelete(null)
      }
    }
  }

  const handleCancelDelete = () => {
    setIsModalOpen(false)
    setProductToDelete(null)
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      {isModalOpen && (
        <SimpleDeleteConfirmation
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}

      {/* 頁首和按鈕 */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">商品管理</h1>
        <Link
          to="/seller/products/new"
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          新增商品
        </Link>
      </div>

      {listStatus === 'failed' && <ErrorMessage message={listError} />}

      {/* 商品列表 (表格) */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                名稱
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                價格
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                庫存
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                狀態
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {listStatus === 'loading' && (
              <tr>
                <td colSpan="5">
                  <Loading />
                </td>
              </tr>
            )}

            {listStatus === 'succeeded' && products.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                  您尚未建立任何商品
                </td>
              </tr>
            )}

            {listStatus === 'succeeded' &&
              products.map(product => (
                <tr key={product.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {product.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {product.stockQuantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        product.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                    <button
                      onClick={() =>
                        navigate(`/seller/products/edit/${product.id}`)
                      }
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(product)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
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
