package ray.shopbackend.model.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;
import ray.shopbackend.model.dto.ProductDto;
import ray.shopbackend.model.entity.Product;

@Mapper(componentModel = "spring")
public interface ProductMapper {
    ProductMapper INSTANCE = Mappers.getMapper(ProductMapper.class);

    @Mapping(source = "seller.id", target = "sellerId")
    @Mapping(source = "status", target = "status")
    ProductDto toDto(Product product);
}
