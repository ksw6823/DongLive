import { PrismaService } from '../shared/database/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(storeId: string, createProductDto: CreateProductDto): Promise<{
        store: {
            id: string;
            name: string;
            businessNumber: string;
        };
    } & {
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }>;
    findAll(storeId?: string, category?: string): Promise<({
        store: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    })[]>;
    findOne(id: string): Promise<{
        store: {
            id: string;
            name: string;
            businessNumber: string;
        };
    } & {
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }>;
    findByStoreId(storeId: string): Promise<{
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }[]>;
    findByCategory(category: string): Promise<void>;
    searchProducts(keyword: string, category?: string): Promise<({
        store: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    })[]>;
    update(id: string, updateProductDto: UpdateProductDto): Promise<{
        store: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }>;
    updateStock(id: string, quantity: number): Promise<{
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }>;
    decreaseStock(id: string, quantity: number): Promise<{
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }>;
    increaseStock(id: string, quantity: number): Promise<{
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }>;
    updateStatus(id: string, isActive: boolean): Promise<{
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    }>;
    getProductStats(storeId: string): Promise<{
        totalProducts: number;
        activeProducts: number;
        outOfStockProducts: number;
        lowStockProducts: number;
    }>;
    getFeaturedProducts(limit?: number): Promise<({
        store: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    })[]>;
    getProductsOnSale(): Promise<({
        store: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        imageUrl: string | null;
        isActive: boolean;
        storeId: string;
        liveSessionId: string | null;
    })[]>;
}
