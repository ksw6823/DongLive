import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../shared/database/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

@Injectable()
export class StoresService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createStoreDto: CreateStoreDto) {
    // Check if user already has a store
    const existingStore = await this.prisma.store.findUnique({
      where: { userId },
    });

    if (existingStore) {
      throw new ForbiddenException('이미 상점을 보유하고 있습니다');
    }

    // Check if business number is unique
    const existingBusinessNumber = await this.prisma.store.findFirst({
      where: { businessNumber: createStoreDto.businessNumber },
    });

    if (existingBusinessNumber) {
      throw new ForbiddenException('이미 등록된 사업자 번호입니다');
    }

    return this.prisma.store.create({
      data: {
        ...createStoreDto,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            phone: true,
            userType: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.store.findMany({
      include: {
        user: {
          select: {
            id: true,
            phone: true,
            userType: true,
          },
        },
        products: {
          where: {
            isActive: true,
          },
          take: 5,
        },
      },
      orderBy: {
        id: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const store = await this.prisma.store.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            phone: true,
            userType: true,
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
        liveSessions: {
          where: {
            status: 'live',
          },
          take: 3,
          orderBy: {
            scheduledAt: 'desc',
          },
        },
      },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    return store;
  }

  async findByUserId(userId: string) {
    const store = await this.prisma.store.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            phone: true,
            userType: true,
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
        liveSessions: {
          orderBy: {
            scheduledAt: 'desc',
          },
          take: 10,
        },
      },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    return store;
  }

  async update(userId: string, updateStoreDto: UpdateStoreDto) {
    const store = await this.prisma.store.findUnique({
      where: { userId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    return this.prisma.store.update({
      where: { userId },
      data: updateStoreDto,
      include: {
        user: {
          select: {
            id: true,
            phone: true,
            userType: true,
          },
        },
      },
    });
  }

  async remove(userId: string) {
    const store = await this.prisma.store.findUnique({
      where: { userId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    return this.prisma.store.delete({
      where: { userId },
    });
  }

  async getStoreStats(storeId: string) {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    const [totalProducts, activeProducts, totalLiveSessions, completedOrders] = await Promise.all([
      this.prisma.product.count({ where: { storeId } }),
      this.prisma.product.count({ where: { storeId, isActive: true } }),
      this.prisma.liveSession.count({ where: { storeId } }),
      this.prisma.order.count({ 
        where: { 
          storeId, 
          status: 'completed' 
        } 
      }),
    ]);

    return {
      totalProducts,
      activeProducts,
      totalLiveSessions,
      completedOrders,
    };
  }
}