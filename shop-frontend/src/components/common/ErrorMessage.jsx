import React from 'react'
import { AlertTriangle } from 'lucide-react'

export default function ErrorMessage({ message }) {
  return (
    <div className="p-4 bg-red-100 text-red-700 rounded-md flex items-center">
      <AlertTriangle className="w-5 h-5 mr-3" />
      <span>{message || '載入失敗，請稍後再試。'}</span>
    </div>
  )
}
