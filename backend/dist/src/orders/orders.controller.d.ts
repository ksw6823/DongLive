import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from '@prisma/client';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    create(req: any, createOrderDto: CreateOrderDto): Promise<{
        store: {
            user: {
                id: string;
                phone: string;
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
        };
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    }>;
    findAll(): Promise<({
        store: {
            user: {
                id: string;
                phone: string;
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
        };
        customer: {
            id: string;
            phone: string;
        };
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    })[]>;
    findOne(id: string): Promise<{
        store: {
            user: {
                id: string;
                phone: string;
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
        };
        customer: {
            id: string;
            phone: string;
        };
        liveSession: {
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
        } | null;
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    }>;
    findMyOrders(req: any): Promise<({
        store: {
            id: string;
            name: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
            userId: string;
        };
        liveSession: {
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
        } | null;
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    })[]>;
    findByStoreId(storeId: string): Promise<({
        customer: {
            id: string;
            phone: string;
        };
        liveSession: {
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
        } | null;
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    })[]>;
    update(id: string, updateOrderDto: UpdateOrderDto): Promise<{
        store: {
            id: string;
            name: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
            userId: string;
        };
        customer: {
            id: string;
            phone: string;
        };
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    }>;
    updateStatus(id: string, status: OrderStatus): Promise<{
        store: {
            id: string;
            name: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
            userId: string;
        };
        customer: {
            id: string;
            phone: string;
        };
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    }>;
    cancelOrder(req: any, id: string): Promise<{
        store: {
            id: string;
            name: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
            userId: string;
        };
        customer: {
            id: string;
            phone: string;
        };
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    }>;
    getStoreStats(storeId: string): Promise<{
        totalOrders: number;
        pendingOrders: number;
        completedOrders: number;
        cancelledOrders: number;
        totalRevenue: number;
    }>;
    getAllOrders(): Promise<({
        store: {
            user: {
                id: string;
                phone: string;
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
        };
        customer: {
            id: string;
            phone: string;
        };
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    })[]>;
    adminUpdateStatus(id: string, status: OrderStatus): Promise<{
        store: {
            id: string;
            name: string;
            businessNumber: string;
            address: string;
            latitude: number | null;
            longitude: number | null;
            category: string | null;
            userId: string;
        };
        customer: {
            id: string;
            phone: string;
        };
    } & {
        id: string;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        paymentMethod: string | null;
        items: import("@prisma/client/runtime/library").JsonValue;
        customerId: string;
    }>;
}
