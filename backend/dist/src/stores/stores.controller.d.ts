import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
export declare class StoresController {
    private readonly storesService;
    constructor(storesService: StoresService);
    create(req: any, createStoreDto: CreateStoreDto): Promise<{
        user: {
            id: string;
            phone: string;
            userType: import("@prisma/client").$Enums.UserType;
        };
    } & {
        id: string;
        name: string;
        businessNumber: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
        category: string | null;
        userId: string;
    }>;
    findAll(): Promise<({
        user: {
            id: string;
            phone: string;
            userType: import("@prisma/client").$Enums.UserType;
        };
        products: {
            id: string;
            name: string;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
            isActive: boolean;
            storeId: string;
            liveSessionId: string | null;
        }[];
    } & {
        id: string;
        name: string;
        businessNumber: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
        category: string | null;
        userId: string;
    })[]>;
    findOne(id: string): Promise<{
        user: {
            id: string;
            phone: string;
            userType: import("@prisma/client").$Enums.UserType;
        };
        liveSessions: {
            id: string;
            storeId: string;
            title: string | null;
            status: import("@prisma/client").$Enums.LiveSessionStatus;
            scheduledAt: Date | null;
            startedAt: Date | null;
            endedAt: Date | null;
            streamKey: string | null;
            hlsUrl: string | null;
            viewerPeak: number;
        }[];
        products: {
            id: string;
            name: string;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
            isActive: boolean;
            storeId: string;
            liveSessionId: string | null;
        }[];
    } & {
        id: string;
        name: string;
        businessNumber: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
        category: string | null;
        userId: string;
    }>;
    findMyStore(req: any): Promise<{
        user: {
            id: string;
            phone: string;
            userType: import("@prisma/client").$Enums.UserType;
        };
        liveSessions: {
            id: string;
            storeId: string;
            title: string | null;
            status: import("@prisma/client").$Enums.LiveSessionStatus;
            scheduledAt: Date | null;
            startedAt: Date | null;
            endedAt: Date | null;
            streamKey: string | null;
            hlsUrl: string | null;
            viewerPeak: number;
        }[];
        products: {
            id: string;
            name: string;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
            isActive: boolean;
            storeId: string;
            liveSessionId: string | null;
        }[];
    } & {
        id: string;
        name: string;
        businessNumber: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
        category: string | null;
        userId: string;
    }>;
    update(req: any, updateStoreDto: UpdateStoreDto): Promise<{
        user: {
            id: string;
            phone: string;
            userType: import("@prisma/client").$Enums.UserType;
        };
    } & {
        id: string;
        name: string;
        businessNumber: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
        category: string | null;
        userId: string;
    }>;
    remove(req: any): Promise<{
        id: string;
        name: string;
        businessNumber: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
        category: string | null;
        userId: string;
    }>;
    getStoreStats(id: string): Promise<{
        totalProducts: number;
        activeProducts: number;
        totalLiveSessions: number;
        completedOrders: number;
    }>;
    findByUserId(userId: string): Promise<{
        user: {
            id: string;
            phone: string;
            userType: import("@prisma/client").$Enums.UserType;
        };
        liveSessions: {
            id: string;
            storeId: string;
            title: string | null;
            status: import("@prisma/client").$Enums.LiveSessionStatus;
            scheduledAt: Date | null;
            startedAt: Date | null;
            endedAt: Date | null;
            streamKey: string | null;
            hlsUrl: string | null;
            viewerPeak: number;
        }[];
        products: {
            id: string;
            name: string;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
            isActive: boolean;
            storeId: string;
            liveSessionId: string | null;
        }[];
    } & {
        id: string;
        name: string;
        businessNumber: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
        category: string | null;
        userId: string;
    }>;
}
