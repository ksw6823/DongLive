import { PrismaService } from '../shared/database/prisma.service';
import { CreateLiveSessionDto } from './dto/create-live-session.dto';
import { UpdateLiveSessionDto } from './dto/update-live-session.dto';
import { LiveSessionStatus } from '@prisma/client';
export declare class LiveSessionsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(storeId: string, createLiveSessionDto: CreateLiveSessionDto): Promise<{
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
    update(storeId: string, id: string, updateLiveSessionDto: UpdateLiveSessionDto): Promise<{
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
    remove(storeId: string, id: string): Promise<{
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
    startLiveSession(storeId: string, id: string): Promise<{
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
    endLiveSession(storeId: string, id: string): Promise<{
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
    getUpcomingLiveSessions(): Promise<({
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
    getLiveNowSessions(): Promise<({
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
    updateStatus(storeId: string, sessionId: string, status: LiveSessionStatus): Promise<{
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
    startStream(storeId: string, sessionId: string): Promise<{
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
    endStream(storeId: string, sessionId: string): Promise<{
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
    getStreamInfo(sessionId: string): Promise<{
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
