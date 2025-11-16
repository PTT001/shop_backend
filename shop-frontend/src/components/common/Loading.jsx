import React from 'react'
import { Loader2 } from 'lucide-react'

export default function Loading() {
  return (
    <div className="flex justify-center items-center py-10">
      <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
    </div>
  )
}
