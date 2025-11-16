# 🛒 ShopInventory - 多商家電商庫存管理系統

這是一個基於 Spring Boot 和 React 的全端專案，專注於展現高併發場景下的庫存管理技術。

## ✨ 核心特色

* **高併發庫存控制**：使用 **Redis 分散式鎖** (Lua 腳本) 確保下單時庫存扣減的原子性，防止超賣。
* **非同步架構**：使用 **RabbitMQ** 處理訂單後續任務，包括使用 **DLX + TTL 實現 15 分鐘訂單自動取消**。
* **全端架構**：後端 Spring Boot (Java 17) + 前端 React 18 (Vite)。
* **現代化安全**：使用 **Spring Security + JWT** 進行 API 認證與授權。
* **容器化部署**：完整的 **Docker Compose** 設定，一鍵啟動所有服務 (Backend, Frontend, Postgres, Redis, RabbitMQ)。
* **API 文件**：整合 SpringDoc (Swagger) 自動生成 API 文件。

---

## 🛠️ 技術棧

| 類別        | 技術                                               |
|:----------|:-------------------------------------------------|
| **後端**    | Spring Boot 3.2+, Java 17, Spring Security (JWT) |
| **資料庫**   | PostgreSQL 15, Spring Data JPA                   |
| **併發/快取** | Redis (用於分散式鎖)                                   |
| **訊息佇列**  | RabbitMQ (AMQP)                                  |
| **前端**    | React 18 (Vite), Redux Toolkit, React Router v6  |
| **UI**    | Tailwind CSS, Lucide Icons                       |
| **API**   | REST, SpringDoc OpenAPI 3.0                      |
| **部署**    | Docker, Docker Compose, Nginx                    |

---

## 🚀 快速開始 (Docker 部署)

這是最推薦的啟動方式，它會一次啟動所有服務。

1. **確保 Docker 已安裝** 且正在執行。
2. **打包後端 JAR 檔**：
   ```bash
   # 進入 backend 資料夾
   cd backend
   # (如果您使用 Windows)
   .\mvnw clean package -DskipTests
   # (如果您使用 Mac/Linux)
   ./mvnw clean package -DskipTests
   ```
3. **退回根目錄**並使用 Docker Compose 啟動：
   ```bash
   # 回到 shop/ 根目錄
   cd ..
   # 啟動所有服務 (包含建置 frontend 和 backend 映像檔)
   docker-compose up --build -d
   ```

4. **服務訪問**：
    * **前端 (React)**: `http://localhost:3000`
    * **後端 API (Swagger)**: `http://localhost:8080/swagger-ui.html`
    * **RabbitMQ 管理介面**: `http://localhost:15674` (帳號: `guest` / 密碼: `guest`)
    * **PostgreSQL (外部)**: `localhost:5434` (用於 DBeaver 等工具連線)
    * **Redis (外部)**: `localhost:6381`

5. **停止服務**：
   ```bash
   docker-compose down -v # -v 會刪除資料庫 (用於重置)
   ```

---

## 🧑‍💻 本地開發 (推薦)

如果您想分開啟動，以便於偵錯 (Debug)。

1. **啟動基礎設施**：
   ```bash
   # 只啟動 DB, Redis, RabbitMQ
   docker-compose up -d postgres redis rabbitmq
   ```
2. **啟動後端 (Backend)**：
    * 在 IntelliJ IDEA (或其他 IDE) 中打開 `backend` 專案。
    * `application.yml` 已設定好使用 `localhost:5434` (DB) 和 `localhost:6381` (Redis) 等預設值。
    * 直接執行 `ShopBackendApplication.java`。
    * 服務將啟動於 `http://localhost:8080`。

3. **啟動前端 (Frontend)**：
   ```bash
   cd front-end
   npm install
   npm run dev
   ```
    * 服務將啟動於 `http://localhost:3000`。

---

## 🧪 API 端點

### 認證 (Auth)

* `POST /api/auth/register` - 註冊 (BUYER / SELLER)
* `POST /api/auth/login` - 登入

### 購物車 (Cart) - (需 BUYER 權限)

* `GET /api/cart` - 獲取我的購物車
* `POST /api/cart/add` - 加入購物車
* `PUT /api/cart/update/{productId}` - 更新數量
* `DELETE /api/cart/remove/{productId}` - 移除商品

### 訂單 (Orders) - (需 BUYER 權限)

* `POST /api/orders` - 建立訂單 (高併發端點)

*(完整 API 請參考: `http://localhost:8080/swagger-ui.html`)*