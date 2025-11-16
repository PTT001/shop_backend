# 階段 1: 建置 React 應用
FROM node:18-alpine AS build
WORKDIR /app
COPY package.json ./
COPY package-lock.json ./
RUN npm install
COPY . .
# 執行 'build' 腳本，生成靜態檔案
RUN npm run build

# 階段 2: 服務 (使用 Nginx)
FROM nginx:1.25-alpine
# 複製建置好的靜態檔案到 Nginx 的 HTML 目錄
COPY --from=build /app/dist /usr/share/nginx/html
# (可選) 複製自訂的 Nginx 設定檔 (用於處理 React Router)
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# Nginx 預設會在 80 port 啟動
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]