import { StoresService } from '../stores/stores.service';
import { LiveSessionsService } from './live-sessions.service';
import { CreateLiveSessionDto } from './dto/create-live-session.dto';
import { UpdateLiveSessionDto } from './dto/update-live-session.dto';
export declare class LiveSessionsController {
    private readonly liveSessionsService;
    private readonly storesService;
    constructor(liveSessionsService: LiveSessionsService, storesService: StoresService);
    create(req: any, createLiveSessionDto: CreateLiveSessionDto): Promise<{
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    findAll(): Promise<({
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    })[]>;
    getUpcoming(): Promise<({
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    })[]>;
    getLiveNow(): Promise<({
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    })[]>;
    findOne(id: string): Promise<{
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    findByStoreId(storeId: string): Promise<({
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    })[]>;
    update(req: any, id: string, updateLiveSessionDto: UpdateLiveSessionDto): Promise<{
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    remove(req: any, id: string): Promise<{
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    startLive(req: any, id: string): Promise<{
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    endLive(req: any, id: string): Promise<{
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    getMySessions(req: any): Promise<({
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    })[]>;
    updateStatus(req: any, id: string, body: {
        status: 'scheduled' | 'live' | 'ended';
    }): Promise<{
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    startStream(req: any, id: string): Promise<{
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    endStream(req: any, id: string): Promise<{
        store: {
            user: {
                id: string;
                phone: string;
                userType: import("@prisma/client").$Enums.UserType;
            };
        } & {
            id: string;
            name: string;
            userId: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
        };
        products: {
            id: string;
            storeId: string;
            isActive: boolean;
            name: string;
            liveSessionId: string | null;
            price: number;
            discountPrice: number | null;
            stock: number;
            imageUrl: string | null;
        }[];
    } & {
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
    getStreamInfo(id: string): Promise<{
        id: string;
        title: string | null;
        status: import("@prisma/client").$Enums.LiveSessionStatus;
        scheduledAt: Date | null;
        startedAt: Date | null;
        endedAt: Date | null;
        streamKey: string | null;
        hlsUrl: string | null;
        viewerPeak: number;
        storeId: string;
    }>;
}
