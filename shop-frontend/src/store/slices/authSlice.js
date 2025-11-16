import { createSlice } from '@reduxjs/toolkit'

// 嘗試從 localStorage 獲取初始狀態
const loadAuthState = () => {
  try {
    const serializedState = localStorage.getItem('auth')
    if (serializedState === null) {
      return { user: null, token: null, isAuthenticated: false }
    }
    const { user, token } = JSON.parse(serializedState)
    return { user, token, isAuthenticated: !!token }
  } catch (err) {
    return { user: null, token: null, isAuthenticated: false }
  }
}

const initialState = loadAuthState()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // 登入成功時調用
    setCredentials(state, action) {
      const { user, token } = action.payload
      state.user = user
      state.token = token
      state.isAuthenticated = true

      // 將認證狀態儲存到 localStorage
      try {
        const serializedState = JSON.stringify({ user, token })
        localStorage.setItem('auth', serializedState)
      } catch (e) {
        console.error('Could not save auth state to localStorage', e)
      }
    },
    // 登出時調用
    logout(state) {
      state.user = null
      state.token = null
      state.isAuthenticated = false

      // 從 localStorage 移除
      try {
        localStorage.removeItem('auth')
      } catch (e) {
        console.error('Could not remove auth state from localStorage', e)
      }
    }
  }
})

export const { setCredentials, logout } = authSlice.actions

export default authSlice.reducer

// Selectors (方便在組件中獲取狀態)
export const selectIsAuthenticated = state => state.auth.isAuthenticated
export const selectUser = state => state.auth.user
export const selectToken = state => state.auth.token
