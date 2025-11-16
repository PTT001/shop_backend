package ray.shopbackend.model.enums;

public enum OrderStatus {
    PENDING,    // 待付款
    PAID,       // 已付款
    SHIPPING,   // 配送中
    COMPLETED,  // 已完成
    CANCELLED   // 已取消
}
