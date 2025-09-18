import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(req: any, createProductDto: CreateProductDto): Promise<{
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
    findAll(): Promise<({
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
    searchProducts(keyword: string): Promise<({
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
    findByCategory(category: string): Promise<void>;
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
    findMyStoreProducts(req: any): Promise<{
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
    updateStatus(id: string, status: string): Promise<{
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
    getStoreStats(storeId: string): Promise<{
        totalProducts: number;
        activeProducts: number;
        outOfStockProducts: number;
        lowStockProducts: number;
    }>;
    getMyStoreStats(req: any): Promise<{
        totalProducts: number;
        activeProducts: number;
        outOfStockProducts: number;
        lowStockProducts: number;
    }>;
    getAllProducts(): Promise<({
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
    adminUpdateStatus(id: string, status: string): Promise<{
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
}
