package ray.shopbackend.mq.consumer;

import com.rabbitmq.client.Channel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.support.AmqpHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;
import ray.shopbackend.config.RabbitMQConfig;
import ray.shopbackend.model.dto.OrderDTO;

import java.io.IOException;

@Component
@Slf4j
public class NotificationConsumer {

    // @Autowired
    // private NotificationService notificationService; // (第4輪會建立)

    /**
     * 監聽通知佇列
     */
    @RabbitListener(queues = RabbitMQConfig.NOTIFICATION_QUEUE)
    public void handleOrderCreatedNotification(OrderDTO orderDTO, Channel channel, @Header(AmqpHeaders.DELIVERY_TAG) long deliveryTag) throws IOException {
        log.info("Received order created notification for order number: {}", orderDTO.getOrderNumber());

        try {
            // 呼叫通知服務發送 Email
            // notificationService.sendOrderConfirmationEmail(orderDTO);
            log.info("Simulating email send for order: {}", orderDTO.getOrderNumber());

            // 手動確認訊息
            channel.basicAck(deliveryTag, false);
        } catch (Exception e) {
            log.error("Failed to send notification for order: {}", orderDTO.getOrderNumber(), e);
            // 拒絕並重試 (或發送到錯誤佇列)
            channel.basicNack(deliveryTag, false, false); // true = 重新入隊
        }
    }
}
