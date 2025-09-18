import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../shared/database/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createOrderDto: CreateOrderDto) {
    const { storeId, liveSessionId, items, totalAmount, ...orderData } = createOrderDto;

    // Verify store exists
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    // Verify live session exists and is active
    const liveSession = await this.prisma.liveSession.findUnique({
      where: { id: liveSessionId },
    });

    if (!liveSession) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다');
    }

    if (liveSession.status !== 'live') {
      throw new BadRequestException('진행 중인 라이브 세션에서만 주문이 가능합니다');
    }

    // Verify products exist and are active
    for (const item of items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new NotFoundException(`상품을 찾을 수 없습니다: ${item.productId}`);
      }

      if (!product.isActive) {
        throw new BadRequestException(`판매 중지된 상품입니다: ${product.name}`);
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(`재고가 부족합니다: ${product.name}`);
      }
    }

    // Calculate total amount from items to prevent manipulation
    const calculatedTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
      throw new BadRequestException('주문 금액이 일치하지 않습니다');
    }

    // Create order transaction
    return this.prisma.$transaction(async (prisma) => {
      // Create order
      const order = await prisma.order.create({
        data: {
          ...orderData,
          totalAmount,
          status: OrderStatus.pending,
          customerId: userId,
          storeId,
          liveSessionId,
          pickupTime: new Date(), // 기본값으로 현재 시간 사용
          items: items as any
        },
        include: {
          store: {
            include: {
              user: {
                select: {
                  id: true,
                  phone: true,
                },
              },
            },
          },
        },
      });

      // Update product stock
      for (const item of items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      return order;
    });
  }

  async findAll() {
    return this.prisma.order.findMany({
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
              },
            },
          },
        },
        customer: {
          select: {
            id: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
              },
            },
          },
        },
        customer: {
          select: {
            id: true,
            phone: true,
          },
        },
        liveSession: true,
      },
    });

    if (!order) {
      throw new NotFoundException('주문을 찾을 수 없습니다');
    }

    return order;
  }

  async findByUserId(userId: string) {
    return this.prisma.order.findMany({
      where: { customerId: userId },
      include: {
        store: true,
        liveSession: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByStoreId(storeId: string) {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    return this.prisma.order.findMany({
      where: { storeId },
      include: {
        customer: {
          select: {
            id: true,
            phone: true,
          },
        },
        liveSession: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('주문을 찾을 수 없습니다');
    }

    // Only allow updating shipping information
    const { shippingAddress, recipientName, recipientPhone } = updateOrderDto;
    
    return this.prisma.order.update({
      where: { id },
      data: {
        ...(shippingAddress && { shippingAddress }),
        ...(recipientName && { recipientName }),
        ...(recipientPhone && { recipientPhone }),
        pickupTime: new Date(), // 기본값으로 현재 시간 사용
      },
      include: {
        store: true,
        customer: {
          select: {
            id: true,
            phone: true,
          },
        },
      },
    });
  }

  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('주문을 찾을 수 없습니다');
    }

    return this.prisma.order.update({
      where: { id },
      data: { status },
      include: {
        store: true,
        customer: {
          select: {
            id: true,
            phone: true,
          },
        },
      },
    });
  }

  async cancelOrder(userId: string, id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('주문을 찾을 수 없습니다');
    }

    if (order.customerId !== userId) {
      throw new ForbiddenException('본인의 주문만 취소할 수 있습니다');
    }

    if (order.status !== OrderStatus.pending) {
      throw new BadRequestException('처리 중이거나 완료된 주문은 취소할 수 없습니다');
    }

    // Transaction to cancel order and restore stock
    return this.prisma.$transaction(async (prisma) => {
      // Get order items from JSON field
      const orderItems = order.items as any[];

      // Restore product stock
      for (const item of orderItems) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      // Update order status
      return prisma.order.update({
        where: { id },
        data: { status: OrderStatus.cancelled },
        include: {
          store: true,
          customer: {
            select: {
              id: true,
              phone: true,
            },
          },
        },
      });
    });
  }

  async getOrderStats(storeId: string) {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalRevenue
    ] = await Promise.all([
      this.prisma.order.count({ where: { storeId } }),
      this.prisma.order.count({ where: { storeId, status: OrderStatus.pending } }),
      this.prisma.order.count({ where: { storeId, status: OrderStatus.completed } }),
      this.prisma.order.count({ where: { storeId, status: OrderStatus.cancelled } }),
      this.prisma.order.aggregate({
        where: { 
          storeId, 
          status: OrderStatus.completed 
        },
        _sum: { totalAmount: true },
      }),
    ]);

    return {
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
    };
  }
}