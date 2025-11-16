import axios from 'axios'
import { store } from '../store/store'
import { logout } from '../store/slices/authSlice'

const api = axios.create({
  baseURL: 'http://localhost:8084/api' // 您的後端 API 位置
})

// 請求攔截器 - 加入 JWT Token
api.interceptors.request.use(
  config => {
    const token = store.getState().auth.token // 從 Redux store 獲取 token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// 回應攔截器 - 處理 401 (Token 過期/無效)
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Token 過期或無效
      console.error('Authentication Error: Token expired or invalid.')
      // 派發 logout action
      store.dispatch(logout())
      // 重新導向到登入頁
      window.location.href = '/login'
    }

    // 返回後端回傳的具體錯誤訊息
    return Promise.reject(error.response?.data || error.message)
  }
)

export default api
