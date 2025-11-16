package ray.shopbackend.service;

import ray.shopbackend.exception.ProductNotFoundException;
import ray.shopbackend.model.dto.AddToCartRequest;
import ray.shopbackend.model.dto.CartDto;
import ray.shopbackend.model.dto.CartItemDto;
import ray.shopbackend.model.entity.CartItem;
import ray.shopbackend.model.entity.Product;
import ray.shopbackend.model.entity.User;
import ray.shopbackend.model.mapper.CartMapper;
import ray.shopbackend.repository.CartItemRepository;
import ray.shopbackend.repository.ProductRepository;
import ray.shopbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final CartMapper cartMapper;
    private final UserRepository userRepository; // 用於獲取 User 實體

    /**
     * 獲取用戶的購物車
     */
    public CartDto getCart(Long userId) {
        List<CartItem> items = cartItemRepository.findByUserId(userId);

        List<CartItemDto> itemDtos = items.stream()
                .map(cartMapper::toDto)
                .collect(Collectors.toList());

        return calculateCart(itemDtos);
    }

    /**
     * 加入商品到購物車
     */
    public CartDto addToCart(Long userId, AddToCartRequest request) {
        Long productId = request.getProductId();
        int quantity = request.getQuantity();

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("商品不存在: " + productId));

        // 檢查庫存
        if (product.getStockQuantity() < quantity) {
            throw new IllegalArgumentException("庫存不足");
        }

        // 獲取 User 引用
        User user = userRepository.getReferenceById(userId);

        // 檢查購物車中是否已存在
        Optional<CartItem> existingItem = cartItemRepository.findByUserIdAndProductId(userId, productId);

        if (existingItem.isPresent()) {
            // 已存在，更新數量
            CartItem cartItem = existingItem.get();
            int newQuantity = cartItem.getQuantity() + quantity;
            // 再次檢查庫存
            if (product.getStockQuantity() < newQuantity) {
                cartItem.setQuantity(product.getStockQuantity()); // 設為最大庫存
            } else {
                cartItem.setQuantity(newQuantity);
            }
            cartItemRepository.save(cartItem);
        } else {
            // 不存在，新增項目
            CartItem newItem = CartItem.builder()
                    .user(user)
                    .product(product)
                    .quantity(quantity)
                    .build();
            cartItemRepository.save(newItem);
        }

        return getCart(userId); // 返回更新後的購物車
    }

    /**
     * 更新購物車商品數量
     */
    public CartDto updateCartItemQuantity(Long userId, Long productId, int quantity) {
        if (quantity <= 0) {
            return removeFromCart(userId, productId); // 數量小於等於0則移除
        }

        CartItem cartItem = cartItemRepository.findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new ProductNotFoundException("購物車項目不存在"));

        Product product = cartItem.getProduct();

        // 檢查庫存
        if (product.getStockQuantity() < quantity) {
            cartItem.setQuantity(product.getStockQuantity()); // 設為最大庫存
        } else {
            cartItem.setQuantity(quantity);
        }
        cartItemRepository.save(cartItem);

        return getCart(userId);
    }

    /**
     * 從購物車移除商品
     */
    public CartDto removeFromCart(Long userId, Long productId) {
        cartItemRepository.deleteByUserIdAndProductId(userId, productId);
        return getCart(userId);
    }

    /**
     * 計算購物車總金額
     */
    private CartDto calculateCart(List<CartItemDto> itemDtos) {
        CartDto cartDto = new CartDto();
        BigDecimal totalAmount = BigDecimal.ZERO;
        int totalItems = 0;

        for (CartItemDto item : itemDtos) {
            totalAmount = totalAmount.add(item.getPrice().multiply(new BigDecimal(item.getQuantity())));
            totalItems += item.getQuantity();
        }

        cartDto.setItems(itemDtos);
        cartDto.setTotalAmount(totalAmount);
        cartDto.setTotalItems(totalItems);
        return cartDto;
    }
}
