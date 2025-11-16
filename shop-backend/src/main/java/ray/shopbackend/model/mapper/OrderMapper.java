package ray.shopbackend.model.mapper;

import ray.shopbackend.model.dto.OrderDTO;
import ray.shopbackend.model.entity.Order;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring", uses = {OrderItemMapper.class}) // 告訴它去使用 OrderItemMapper
public interface OrderMapper {
    OrderMapper INSTANCE = Mappers.getMapper(OrderMapper.class);

    @Mapping(source = "buyer.username", target = "buyerUsername") // 從關聯的 User 實體獲取名稱
    @Mapping(source = "orderItems", target = "items")
        // MapStruct 會自動使用 OrderItemMapper
    OrderDTO toDto(Order order);
}