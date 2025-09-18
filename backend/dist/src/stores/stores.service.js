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
exports.StoresService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../shared/database/prisma.service");
let StoresService = class StoresService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, createStoreDto) {
        const existingStore = await this.prisma.store.findUnique({
            where: { userId },
        });
        if (existingStore) {
            throw new common_1.ForbiddenException('이미 상점을 보유하고 있습니다');
        }
        const existingBusinessNumber = await this.prisma.store.findFirst({
            where: { businessNumber: createStoreDto.businessNumber },
        });
        if (existingBusinessNumber) {
            throw new common_1.ForbiddenException('이미 등록된 사업자 번호입니다');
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
        }
        return store;
    }
    async findByUserId(userId) {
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
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
        }
        return store;
    }
    async update(userId, updateStoreDto) {
        const store = await this.prisma.store.findUnique({
            where: { userId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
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
    async remove(userId) {
        const store = await this.prisma.store.findUnique({
            where: { userId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
        }
        return this.prisma.store.delete({
            where: { userId },
        });
    }
    async getStoreStats(storeId) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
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
};
exports.StoresService = StoresService;
exports.StoresService = StoresService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StoresService);
//# sourceMappingURL=stores.service.js.map