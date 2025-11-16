import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setCredentials } from '../../store/slices/authSlice'
import api from '../../services/api'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

// 驗證 Schema
const registerSchema = z.object({
  username: z.string().min(1, { message: '用戶名稱不可為空' }),
  email: z.string().email({ message: 'Email 格式不正確' }),
  password: z.string().min(6, { message: '密碼至少需要 6 個字元' }),
  role: z.enum(['BUYER', 'SELLER'], { message: '請選擇一個角色' })
})

export default function RegisterPage() {
  const [apiError, setApiError] = useState(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(registerSchema)
  })

  const onSubmit = async data => {
    setApiError(null)
    try {
      const response = await api.post('/auth/register', data)
      const { token, ...user } = response.data.data

      dispatch(setCredentials({ user, token }))
      navigate('/')
    } catch (error) {
      setApiError(error.message || '註冊失敗，Email 可能已被使用')
      console.error('Register failed:', error)
    }
  }

  return (
    <div className="flex justify-center items-center">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg">
        <h2 className="text-3xl font-bold text-center text-gray-900">註冊</h2>

        {apiError && (
          <div className="p-3 bg-red-100 text-red-700 rounded-md">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              用戶名稱
            </label>
            <input
              {...register('username')}
              className={`mt-1 block w-full px-3 py-2 border rounded-md ${
                errors.username ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.username && (
              <p className="mt-1 text-sm text-red-600">
                {errors.username.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              {...register('email')}
              className={`mt-1 block w-full px-3 py-2 border rounded-md ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              密碼
            </label>
            <input
              type="password"
              {...register('password')}
              className={`mt-1 block w-full px-3 py-2 border rounded-md ${
                errors.password ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              註冊為
            </label>
            <select
              {...register('role')}
              className={`mt-1 block w-full px-3 py-2 border rounded-md ${
                errors.role ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">請選擇...</option>
              <option value="BUYER">買家 (Buyer)</option>
              <option value="SELLER">商家 (Seller)</option>
            </select>
            {errors.role && (
              <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400"
          >
            {isSubmitting ? '註冊中...' : '建立帳號'}
          </button>
        </form>
      </div>
    </div>
  )
}
