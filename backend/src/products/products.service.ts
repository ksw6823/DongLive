import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../shared/database/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';


@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(storeId: string, createProductDto: CreateProductDto) {
    // 상점 존재 여부 확인
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다.');
    }

    // 상품명 중복 확인 (동일 상점 내에서)
    const existingProduct = await this.prisma.product.findFirst({
      where: {
        name: createProductDto.name,
        storeId,
      },
    });

    if (existingProduct) {
      throw new ConflictException('동일한 이름의 상품이 이미 존재합니다.');
    }

    // 상품 생성
    return this.prisma.product.create({
      data: {
        ...createProductDto,
        storeId,
      },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            businessNumber: true,
          },
        },
      },
    });
  }

  async findAll(storeId?: string, category?: string) {
    const where: any = {};
    if (storeId) {
      where.storeId = storeId;
    }
    if (category) {
      where.category = category;
    }

    return this.prisma.product.findMany({
      where,
      include: {
        store: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            businessNumber: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('상품을 찾을 수 없습니다.');
    }

    return product;
  }

  async findByStoreId(storeId: string) {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다.');
    }

    return this.prisma.product.findMany({
      where: { storeId },
      orderBy: {
        id: 'desc',
      },
    });
  }

  async findByCategory(category: string) {
    // 카테고리 기능은 현재 지원되지 않음
    throw new BadRequestException('카테고리 기능은 현재 지원되지 않습니다');
  }

  async searchProducts(keyword: string, category?: string) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: keyword } },
        ],
      },
      include: {
        store: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const product = await this.findOne(id);

    // 상품명 중복 확인 (다른 상품과의 중복)
    if (updateProductDto.name && updateProductDto.name !== product.name) {
      const existingProduct = await this.prisma.product.findFirst({
        where: {
          name: updateProductDto.name,
          storeId: product.storeId,
          NOT: { id },
        },
      });

      if (existingProduct) {
        throw new ConflictException('동일한 이름의 상품이 이미 존재합니다.');
      }
    }

    return this.prisma.product.update({
      where: { id },
      data: updateProductDto,
      include: {
        store: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    const product = await this.findOne(id);

    return this.prisma.product.delete({
      where: { id },
    });
  }

  async updateStock(id: string, quantity: number) {
    if (quantity < 0) {
      throw new BadRequestException('재고 수량은 0 이상이어야 합니다.');
    }

    const product = await this.findOne(id);

    return this.prisma.product.update({
      where: { id },
      data: {
        stock: quantity,
      },
    });
  }

  async decreaseStock(id: string, quantity: number) {
    if (quantity <= 0) {
      throw new BadRequestException('감소 수량은 0보다 커야 합니다.');
    }

    const product = await this.findOne(id);

    if (product.stock < quantity) {
      throw new BadRequestException('재고가 부족합니다.');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        stock: {
          decrement: quantity,
        },
      },
    });
  }

  async increaseStock(id: string, quantity: number) {
    if (quantity <= 0) {
      throw new BadRequestException('증가 수량은 0보다 커야 합니다.');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        stock: {
          increment: quantity,
        },
      },
    });
  }

  async updateStatus(id: string, isActive: boolean) {
    await this.findOne(id);

    return this.prisma.product.update({
      where: { id },
      data: { isActive },
    });
  }

  async getProductStats(storeId: string) {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다.');
    }

    const totalProducts = await this.prisma.product.count({
      where: { storeId },
    });

    const activeProducts = await this.prisma.product.count({
      where: {
        storeId,
        isActive: true,
      },
    });

    const outOfStockProducts = await this.prisma.product.count({
      where: {
        storeId,
        stock: 0,
      },
    });

    const lowStockProducts = await this.prisma.product.count({
      where: {
        storeId,
        stock: {
          lt: 10,
          gt: 0,
        },
      },
    });

    return {
      totalProducts,
      activeProducts,
      outOfStockProducts,
      lowStockProducts,
    };
  }

  async getFeaturedProducts(limit: number = 10) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        stock: { gt: 0 },
      },
      include: {
        store: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
      take: limit,
    });
  }

  async getProductsOnSale() {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        stock: { gt: 0 },
        discountPrice: { not: null },
      },
      include: {
        store: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });
  }
}