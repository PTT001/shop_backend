export const formatCurrency = amount => {
  if (amount === null || amount === undefined) return '$0.00'
  // 這裡使用美元格式，您可以根據需要更改為其他貨幣符號和區域設置
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

export const formatDate = dateString => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('zh-TW') // 示例：台灣繁體中文日期格式
}
