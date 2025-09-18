import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';


@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req, @Body() createProductDto: CreateProductDto) {
    // 상점 주인만 상품 생성 가능
    return this.productsService.create(req.user.id, createProductDto);
  }

  @Get()
  async findAll() {
    return this.productsService.findAll();
  }

  @Get('featured')
  async getFeaturedProducts(@Query('limit') limit: number = 10) {
    return this.productsService.getFeaturedProducts(limit);
  }

  @Get('sale')
  async getProductsOnSale() {
    return this.productsService.getProductsOnSale();
  }

  @Get('search')
  async searchProducts(@Query('q') keyword: string) {
    if (!keyword) {
      return [];
    }
    return this.productsService.searchProducts(keyword);
  }

  @Get('category/:category')
  async findByCategory(@Param('category') category: string) {
    return this.productsService.findByCategory(category);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Get('store/:storeId')
  async findByStoreId(@Param('storeId') storeId: string) {
    return this.productsService.findByStoreId(storeId);
  }

  @Get('my/store')
  @UseGuards(JwtAuthGuard)
  async findMyStoreProducts(@Request() req) {
    // 사용자의 상점 ID로 상품 조회
    return this.productsService.findByStoreId(req.user.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  @Put(':id/stock')
  @UseGuards(JwtAuthGuard)
  async updateStock(
    @Param('id') id: string,
    @Body('quantity') quantity: number,
  ) {
    return this.productsService.updateStock(id, quantity);
  }

  @Put(':id/stock/decrease')
  @UseGuards(JwtAuthGuard)
  async decreaseStock(
    @Param('id') id: string,
    @Body('quantity') quantity: number,
  ) {
    return this.productsService.decreaseStock(id, quantity);
  }

  @Put(':id/stock/increase')
  @UseGuards(JwtAuthGuard)
  async increaseStock(
    @Param('id') id: string,
    @Body('quantity') quantity: number,
  ) {
    return this.productsService.increaseStock(id, quantity);
  }

  @Put(':id/status/:status')
  @UseGuards(JwtAuthGuard)
  async updateStatus(
    @Param('id') id: string,
    @Param('status') status: string,
  ) {
    // 상태를 boolean으로 변환 (기존 ProductStatus.ACTIVE -> true, 그 외 -> false)
    const isActive = status === 'ACTIVE';
    return this.productsService.updateStatus(id, isActive);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @Get('store/:storeId/stats')
  @UseGuards(JwtAuthGuard)
  async getStoreStats(@Param('storeId') storeId: string) {
    return this.productsService.getProductStats(storeId);
  }

  @Get('my/store/stats')
  @UseGuards(JwtAuthGuard)
  async getMyStoreStats(@Request() req) {
    return this.productsService.getProductStats(req.user.id);
  }

  // Admin endpoints
  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  async getAllProducts() {
    return this.productsService.findAll();
  }

  @Put('admin/:id/status')
  @UseGuards(JwtAuthGuard)
  async adminUpdateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    // 상태를 boolean으로 변환 (기존 ProductStatus.ACTIVE -> true, 그 외 -> false)
    const isActive = status === 'ACTIVE';
    return this.productsService.updateStatus(id, isActive);
  }
}