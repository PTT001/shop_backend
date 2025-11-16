package ray.shopbackend.model.mapper;

import ray.shopbackend.model.dto.OrderItemDTO;
import ray.shopbackend.model.entity.OrderItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface OrderItemMapper {
    OrderItemMapper INSTANCE = Mappers.getMapper(OrderItemMapper.class);

    @Mapping(source = "product.id", target = "productId")
    @Mapping(source = "productName", target = "productName") // 使用快照
    @Mapping(source = "price", target = "price")
        // 使用快照
    OrderItemDTO toDto(OrderItem orderItem);

    List<OrderItemDTO> toDtoList(List<OrderItem> orderItems);
}
