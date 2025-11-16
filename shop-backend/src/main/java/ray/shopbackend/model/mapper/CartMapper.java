package ray.shopbackend.model.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import ray.shopbackend.model.dto.CartItemDto;
import ray.shopbackend.model.entity.CartItem;

@Mapper(componentModel = "spring")
public interface CartMapper {
    @Mapping(source = "product.id", target = "productId")
    @Mapping(source = "product.name", target = "productName")
    @Mapping(target = "productImageUrl", expression = "java(\"https://picsum.photos/seed/\" + cartItem.getProduct().getId() + \"/100/100\")")
    @Mapping(source = "product.price", target = "price")
    @Mapping(source = "quantity", target = "quantity")
    CartItemDto toDto(CartItem cartItem);
}
