package ray.shopbackend.mq.consumer;

import com.rabbitmq.client.Channel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.support.AmqpHeaders;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;
import ray.shopbackend.config.RabbitMQConfig;
import ray.shopbackend.model.entity.Order;
import ray.shopbackend.model.enums.OrderStatus;
import ray.shopbackend.repository.OrderRepository;
import ray.shopbackend.service.OrderService;

import java.io.IOException;

@Component
@Slf4j
public class OrderConsumer {

    @Autowired
    private OrderService orderService; // 注入 OrderService

    @Autowired
    private OrderRepository orderRepository;

    /**
     * 監聽死信佇列 (order.cancel.queue)
     * 這裡收到的訊息都是已經在延遲佇列中待了15分鐘的
     */
    @RabbitListener(queues = RabbitMQConfig.ORDER_CANCEL_QUEUE)
    public void handleOrderCancellation(Long orderId, Channel channel, @Header(AmqpHeaders.DELIVERY_TAG) long deliveryTag) throws IOException {
        log.info("Received expired order from DLX for cancellation check: {}", orderId);

        try {
            // 檢查訂單目前狀態
            Order order = orderRepository.findById(orderId).orElse(null);

            if (order == null) {
                log.warn("Order not found, cannot cancel: {}", orderId);
                channel.basicAck(deliveryTag, false); // 訂單不存在, 確認消費
                return;
            }

            // (關鍵) 只有在訂單狀態仍為 "待付款" 時才取消
            if (order.getStatus() == OrderStatus.PENDING) {
                log.info("Order {} is still PENDING. Proceeding with cancellation.", orderId);
                // 呼叫 OrderService 中 (我們即將建立) 的事務方法來取消訂單
                orderService.cancelOrder(orderId);
                channel.basicAck(deliveryTag, false);
            } else {
                log.info("Order {} is already in status {}. No cancellation needed.", orderId, order.getStatus());
            }

            // 手動確認訊息 (ACK)
            channel.basicAck(deliveryTag, false);
        } catch (Exception e) {
            log.error("Failed to process order cancellation for order: {}", orderId, e);
            // 發生異常，拒絕訊息並放回佇列 (或根據策略發送到錯誤佇列)
            channel.basicNack(deliveryTag, false, false); // false = 不重新入隊
        }
    }
}