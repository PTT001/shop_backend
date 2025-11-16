package ray.shopbackend.controller;

import ray.shopbackend.exception.ProductNotFoundException;
import ray.shopbackend.model.dto.ApiResponse;
import ray.shopbackend.model.dto.ProductCreateUpdateDto;
import ray.shopbackend.model.dto.ProductDto;
import ray.shopbackend.model.entity.Product;
import ray.shopbackend.model.entity.User;
import ray.shopbackend.model.mapper.ProductMapper;
import ray.shopbackend.repository.ProductRepository;
import ray.shopbackend.service.ProductService; // 1. 引入 Service
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "2. Products", description = "商品管理 API")
public class ProductController {

    // 2. 注入 Service，移除舊的 Repository
    private final ProductService productService;
    private final ProductRepository productRepository; // 暫時保留給 public API
    private final ProductMapper productMapper;

    // --- 公開 API (Public) ---

    @GetMapping("/public")
    @Operation(summary = "公開 - 獲取商品列表 (分頁)")
    public ResponseEntity<ApiResponse<Page<ProductDto>>> getPublicProducts(Pageable pageable) {
        // 這裡應該只顯示 ACTIVE 的商品 (未來優化)
        Page<ProductDto> products = productRepository.findAll(pageable)
                .map(productMapper::toDto);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/public/{id}")
    @Operation(summary = "公開 - 獲取單一商品詳情")
    public ResponseEntity<ApiResponse<ProductDto>> getPublicProductById(@PathVariable Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("商品不存在: " + id));
        return ResponseEntity.ok(ApiResponse.success(productMapper.toDto(product)));
    }

    // --- 賣家 API (Seller) ---

    @PostMapping("/seller")
    @Operation(summary = "賣家 - 建立新商品", security = @SecurityRequirement(name = "bearerAuth"))
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ApiResponse<ProductDto>> createProduct(
            @Valid @RequestBody ProductCreateUpdateDto dto,
            @AuthenticationPrincipal User user) {
        ProductDto createdProduct = productService.createProduct(dto, user.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(createdProduct, "商品建立成功"));
    }

    @GetMapping("/seller/my")
    @Operation(summary = "賣家 - 獲取我的商品列表", security = @SecurityRequirement(name = "bearerAuth"))
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ApiResponse<Page<ProductDto>>> getMyProducts(
            @AuthenticationPrincipal User user,
            Pageable pageable) {
        Page<ProductDto> products = productService.getProductsBySeller(user.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/seller/{id}")
    @Operation(summary = "賣家 - 獲取我的單一商品 (用於編輯)", security = @SecurityRequirement(name = "bearerAuth"))
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ApiResponse<ProductDto>> getMyProductById(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        ProductDto product = productService.getProductByIdAndSeller(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(product));
    }

    @PutMapping("/seller/{id}")
    @Operation(summary = "賣家 - 更新商品", security = @SecurityRequirement(name = "bearerAuth"))
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ApiResponse<ProductDto>> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductCreateUpdateDto dto,
            @AuthenticationPrincipal User user) {
        ProductDto updatedProduct = productService.updateProduct(id, dto, user.getId());
        return ResponseEntity.ok(ApiResponse.success(updatedProduct, "商品更新成功"));
    }

    @DeleteMapping("/seller/{id}")
    @Operation(summary = "賣家 - 刪除商品", security = @SecurityRequirement(name = "bearerAuth"))
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        productService.deleteProduct(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "商品刪除成功"));
    }
}