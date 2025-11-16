import React from 'react'
import ProductList from '../../components/product/ProductList' // <-- 1. 引入

export default function HomePage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">商品列表</h1>
      <ProductList /> {/* <-- 2. 替換原有內容 */}
    </div>
  )
}
