-- 建立資料庫 (您的 docker-compose 已經自動建立了 'shop_db', 但我們確保連線正確)
-- \c shop_db;

-- --- 1. 建立 ENUM 類型 ---
-- PostgreSQL 推薦先建立自訂類型

CREATE TYPE role_type AS ENUM ('ADMIN', 'SELLER', 'BUYER');
CREATE TYPE product_status_type AS ENUM ('ACTIVE', 'INACTIVE', 'SOLD_OUT');
CREATE TYPE order_status_type AS ENUM ('PENDING', 'PAID', 'SHIPPING', 'COMPLETED', 'CANCELLED');
CREATE TYPE inventory_log_type AS ENUM ('PURCHASE', 'SALE', 'RETURN', 'ADJUSTMENT');

-- --- 2. 建立 'updated_at' 自動更新觸發器 ---
-- 這是 PostgreSQL 實現 'ON UPDATE CURRENT_TIMESTAMP' 的標準方法

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = (NOW() AT TIME ZONE 'UTC'); -- 使用 UTC 時間
RETURN NEW;
END;
$$ language 'plpgsql';

-- --- 3. 建立資料表 ---

-- 用戶表 (users)
CREATE TABLE IF NOT EXISTS users (
                                     id BIGSERIAL PRIMARY KEY,
                                     email VARCHAR(100) UNIQUE NOT NULL,
                                     password VARCHAR(255) NOT NULL,
                                     username VARCHAR(50) NOT NULL,
                                     role role_type NOT NULL,
                                     created_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC'),
                                     updated_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC')
);
-- 套用 'updated_at' 觸發器
CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 商品表 (products)
CREATE TABLE IF NOT EXISTS products (
                                        id BIGSERIAL PRIMARY KEY,
                                        seller_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                                        name VARCHAR(200) NOT NULL,
                                        description TEXT,
                                        price DECIMAL(10,2) NOT NULL,
                                        stock_quantity INT NOT NULL DEFAULT 0,
                                        category VARCHAR(50),
                                        status product_status_type DEFAULT 'ACTIVE',
                                        version BIGINT DEFAULT 0, -- 樂觀鎖
                                        created_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC'),
                                        updated_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC')
);
CREATE INDEX IF NOT EXISTS idx_seller ON products(seller_id);
CREATE INDEX IF NOT EXISTS idx_product_status ON products(status);
-- 套用 'updated_at' 觸發器
CREATE TRIGGER trigger_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 訂單表 (orders)
CREATE TABLE IF NOT EXISTS orders (
                                      id BIGSERIAL PRIMARY KEY,
                                      order_number VARCHAR(50) UNIQUE NOT NULL,
                                      buyer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                                      total_amount DECIMAL(10,2) NOT NULL,
                                      status order_status_type DEFAULT 'PENDING',
                                      created_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC'),
                                      updated_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC')
);
CREATE INDEX IF NOT EXISTS idx_buyer ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_order_status ON orders(status);
-- 套用 'updated_at' 觸發器
CREATE TRIGGER trigger_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 訂單明細表 (order_items)
CREATE TABLE IF NOT EXISTS order_items (
                                           id BIGSERIAL PRIMARY KEY,
                                           order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
                                           product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
                                           product_name VARCHAR(200) NOT NULL, -- 快照
                                           price DECIMAL(10,2) NOT NULL,       -- 快照價格
                                           quantity INT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- 庫存異動紀錄表 (inventory_logs)
CREATE TABLE IF NOT EXISTS inventory_logs (
                                              id BIGSERIAL PRIMARY KEY,
                                              product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
                                              type inventory_log_type NOT NULL,
                                              quantity_change INT NOT NULL,
                                              remaining_stock INT NOT NULL,
                                              reference_id VARCHAR(100),
                                              remark TEXT,
                                              created_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC')
);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_product_id ON inventory_logs(product_id);

-- 購物車表 (cart_items)
CREATE TABLE IF NOT EXISTS cart_items (
                                          id BIGSERIAL PRIMARY KEY,
                                          user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                                          product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
                                          quantity INT NOT NULL DEFAULT 1,
                                          added_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC'),
                                          UNIQUE(user_id, product_id)
);

-- 商品圖片表 (product_images)
CREATE TABLE IF NOT EXISTS product_images (
                                              id BIGSERIAL PRIMARY KEY,
                                              product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
                                              image_url VARCHAR(255) NOT NULL,
                                              is_primary BOOLEAN DEFAULT FALSE,
                                              created_at TIMESTAMPTZ DEFAULT (NOW() AT TIME ZONE 'UTC')
);
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);