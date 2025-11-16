package ray.shopbackend.mq.producer;

import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import ray.shopbackend.config.RabbitMQConfig;
import ray.shopbackend.model.dto.OrderDTO;
import ray.shopbackend.model.entity.Order;

@Service
@Slf4j
public class OrderProducer {

    @Autowired
    private RabbitTemplate rabbitTemplate;

    /**
     * 發送訂單到延遲佇列，用於15分鐘後檢查
     *
     * @param orderId 訂單 ID
     */
    public void sendOrderForCancellationCheck(Long orderId) {
        log.info("Sending order to delay queue for cancellation check: {}", orderId);
        try {
            rabbitTemplate.convertAndSend(
                    RabbitMQConfig.ORDER_DELAY_EXCHANGE,
                    RabbitMQConfig.ORDER_DELAY_ROUTING_KEY,
                    orderId
            );
        } catch (Exception e) {
            log.error("Failed to send order to delay queue: {}", orderId, e);
        }
    }

    public void sendOrderCreatedNotification(OrderDTO orderDto) {
        // 建議 log 也使用 DTO 裡的資訊
        log.info("Sending order created notification: {}", orderDto.getOrderNumber());
        try {
            rabbitTemplate.convertAndSend(
                    RabbitMQConfig.ORDER_EXCHANGE,
                    RabbitMQConfig.ORDER_CREATED_ROUTING_KEY,
                    orderDto // <--- 這裡是主要的修改
            );
        } catch (Exception e) {
            log.error("Failed to send order created notification: {}", orderDto.getOrderNumber(), e);
        }
    }
}
