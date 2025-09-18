"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../shared/database/prisma.service");
const client_1 = require("@prisma/client");
let OrdersService = class OrdersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, createOrderDto) {
        const { storeId, liveSessionId, items, totalAmount, ...orderData } = createOrderDto;
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
        }
        const liveSession = await this.prisma.liveSession.findUnique({
            where: { id: liveSessionId },
        });
        if (!liveSession) {
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다');
        }
        if (liveSession.status !== 'live') {
            throw new common_1.BadRequestException('진행 중인 라이브 세션에서만 주문이 가능합니다');
        }
        for (const item of items) {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
            });
            if (!product) {
                throw new common_1.NotFoundException(`상품을 찾을 수 없습니다: ${item.productId}`);
            }
            if (!product.isActive) {
                throw new common_1.BadRequestException(`판매 중지된 상품입니다: ${product.name}`);
            }
            if (product.stock < item.quantity) {
                throw new common_1.BadRequestException(`재고가 부족합니다: ${product.name}`);
            }
        }
        const calculatedTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
            throw new common_1.BadRequestException('주문 금액이 일치하지 않습니다');
        }
        return this.prisma.$transaction(async (prisma) => {
            const order = await prisma.order.create({
                data: {
                    ...orderData,
                    totalAmount,
                    status: client_1.OrderStatus.pending,
                    customerId: userId,
                    storeId,
                    liveSessionId,
                    pickupTime: new Date(),
                    items: items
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('주문을 찾을 수 없습니다');
        }
        return order;
    }
    async findByUserId(userId) {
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
    async findByStoreId(storeId) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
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
    async update(id, updateOrderDto) {
        const order = await this.prisma.order.findUnique({
            where: { id },
        });
        if (!order) {
            throw new common_1.NotFoundException('주문을 찾을 수 없습니다');
        }
        const { shippingAddress, recipientName, recipientPhone } = updateOrderDto;
        return this.prisma.order.update({
            where: { id },
            data: {
                ...(shippingAddress && { shippingAddress }),
                ...(recipientName && { recipientName }),
                ...(recipientPhone && { recipientPhone }),
                pickupTime: new Date(),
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
    async updateStatus(id, status) {
        const order = await this.prisma.order.findUnique({
            where: { id },
        });
        if (!order) {
            throw new common_1.NotFoundException('주문을 찾을 수 없습니다');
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
    async cancelOrder(userId, id) {
        const order = await this.prisma.order.findUnique({
            where: { id },
        });
        if (!order) {
            throw new common_1.NotFoundException('주문을 찾을 수 없습니다');
        }
        if (order.customerId !== userId) {
            throw new common_1.ForbiddenException('본인의 주문만 취소할 수 있습니다');
        }
        if (order.status !== client_1.OrderStatus.pending) {
            throw new common_1.BadRequestException('처리 중이거나 완료된 주문은 취소할 수 없습니다');
        }
        return this.prisma.$transaction(async (prisma) => {
            const orderItems = order.items;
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
            return prisma.order.update({
                where: { id },
                data: { status: client_1.OrderStatus.cancelled },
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
    async getOrderStats(storeId) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
        }
        const [totalOrders, pendingOrders, completedOrders, cancelledOrders, totalRevenue] = await Promise.all([
            this.prisma.order.count({ where: { storeId } }),
            this.prisma.order.count({ where: { storeId, status: client_1.OrderStatus.pending } }),
            this.prisma.order.count({ where: { storeId, status: client_1.OrderStatus.completed } }),
            this.prisma.order.count({ where: { storeId, status: client_1.OrderStatus.cancelled } }),
            this.prisma.order.aggregate({
                where: {
                    storeId,
                    status: client_1.OrderStatus.completed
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
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map