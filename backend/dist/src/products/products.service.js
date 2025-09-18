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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../shared/database/prisma.service");
let ProductsService = class ProductsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(storeId, createProductDto) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다.');
        }
        const existingProduct = await this.prisma.product.findFirst({
            where: {
                name: createProductDto.name,
                storeId,
            },
        });
        if (existingProduct) {
            throw new common_1.ConflictException('동일한 이름의 상품이 이미 존재합니다.');
        }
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
    async findAll(storeId, category) {
        const where = {};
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('상품을 찾을 수 없습니다.');
        }
        return product;
    }
    async findByStoreId(storeId) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다.');
        }
        return this.prisma.product.findMany({
            where: { storeId },
            orderBy: {
                id: 'desc',
            },
        });
    }
    async findByCategory(category) {
        throw new common_1.BadRequestException('카테고리 기능은 현재 지원되지 않습니다');
    }
    async searchProducts(keyword, category) {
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
    async update(id, updateProductDto) {
        const product = await this.findOne(id);
        if (updateProductDto.name && updateProductDto.name !== product.name) {
            const existingProduct = await this.prisma.product.findFirst({
                where: {
                    name: updateProductDto.name,
                    storeId: product.storeId,
                    NOT: { id },
                },
            });
            if (existingProduct) {
                throw new common_1.ConflictException('동일한 이름의 상품이 이미 존재합니다.');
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
    async remove(id) {
        const product = await this.findOne(id);
        return this.prisma.product.delete({
            where: { id },
        });
    }
    async updateStock(id, quantity) {
        if (quantity < 0) {
            throw new common_1.BadRequestException('재고 수량은 0 이상이어야 합니다.');
        }
        const product = await this.findOne(id);
        return this.prisma.product.update({
            where: { id },
            data: {
                stock: quantity,
            },
        });
    }
    async decreaseStock(id, quantity) {
        if (quantity <= 0) {
            throw new common_1.BadRequestException('감소 수량은 0보다 커야 합니다.');
        }
        const product = await this.findOne(id);
        if (product.stock < quantity) {
            throw new common_1.BadRequestException('재고가 부족합니다.');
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
    async increaseStock(id, quantity) {
        if (quantity <= 0) {
            throw new common_1.BadRequestException('증가 수량은 0보다 커야 합니다.');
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
    async updateStatus(id, isActive) {
        await this.findOne(id);
        return this.prisma.product.update({
            where: { id },
            data: { isActive },
        });
    }
    async getProductStats(storeId) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다.');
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
    async getFeaturedProducts(limit = 10) {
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
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map