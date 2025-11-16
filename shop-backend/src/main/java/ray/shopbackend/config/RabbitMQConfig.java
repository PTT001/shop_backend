package ray.shopbackend.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // --- 1. 正常的訂單交換機 (用於即時通知) ---
    public static final String ORDER_EXCHANGE = "order.exchange";
    public static final String NOTIFICATION_QUEUE = "notification.queue";
    public static final String ORDER_CREATED_ROUTING_KEY = "order.created";

    @Bean
    public DirectExchange orderExchange() {
        return new DirectExchange(ORDER_EXCHANGE);
    }

    @Bean
    public Queue notificationQueue() {
        return QueueBuilder.durable(NOTIFICATION_QUEUE).build();
    }

    @Bean
    public Binding notificationBinding() {
        return BindingBuilder
                .bind(notificationQueue())
                .to(orderExchange())
                .with(ORDER_CREATED_ROUTING_KEY);
    }

    // --- 2. 延遲佇列 (用於15分鐘自動取消訂單) ---
    // 這是利用 TTL (Time-To-Live) + DLX (Dead-Letter-Exchange) 實現的

    // 延遲佇列的交換機
    public static final String ORDER_DELAY_EXCHANGE = "order.delay.exchange";
    // 延遲佇列 (無人監聽, 訊息在此等待15分鐘)
    public static final String ORDER_DELAY_QUEUE = "order.delay.queue";
    public static final String ORDER_DELAY_ROUTING_KEY = "order.delay.routing";

    // 死信交換機 (DLX), 訊息到期後會被轉發到這裡
    public static final String ORDER_DLX = "order.dlx";
    // 死信佇列 (真正由 Consumer 監聽的佇列)
    public static final String ORDER_CANCEL_QUEUE = "order.cancel.queue";
    public static final String ORDER_CANCEL_ROUTING_KEY = "order.cancel.routing";

    // A. 建立延遲交換機
    @Bean
    public DirectExchange delayExchange() {
        return new DirectExchange(ORDER_DELAY_EXCHANGE);
    }

    // B. 建立死信交換機 (DLX)
    @Bean
    public DirectExchange deadLetterExchange() {
        return new DirectExchange(ORDER_DLX);
    }

    // C. 建立延遲佇列 (綁定 TTL 和 DLX)
    @Bean
    public Queue delayQueue() {
        return QueueBuilder.durable(ORDER_DELAY_QUEUE)
                .withArgument("x-message-ttl", 900000) // 15分鐘 = 900,000 毫秒
                .withArgument("x-dead-letter-exchange", ORDER_DLX)
                .withArgument("x-dead-letter-routing-key", ORDER_CANCEL_ROUTING_KEY)
                .build();
    }

    // D. 建立死信佇列 (用於接收到期的訊息)
    @Bean
    public Queue cancelQueue() {
        return QueueBuilder.durable(ORDER_CANCEL_QUEUE).build();
    }

    // E. 綁定延遲佇列到延遲交換機
    @Bean
    public Binding delayBinding() {
        return BindingBuilder
                .bind(delayQueue())
                .to(delayExchange())
                .with(ORDER_DELAY_ROUTING_KEY);
    }

    // F. 綁定死信佇列到死信交換機
    @Bean
    public Binding cancelBinding() {
        return BindingBuilder
                .bind(cancelQueue())
                .to(deadLetterExchange())
                .with(ORDER_CANCEL_ROUTING_KEY);
    }

    // --- 3. RabbitTemplate 序列化設定 ---
    // 讓 RabbitMQ 可以發送和接收 JSON 格式的 Java 物件
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory, MessageConverter messageConverter) {
        RabbitTemplate rabbitTemplate = new RabbitTemplate(connectionFactory);
        rabbitTemplate.setMessageConverter(messageConverter);
        return rabbitTemplate;
    }
}
