import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../shared/database/prisma.service';
interface AuthenticatedSocket extends Socket {
    user: {
        id: string;
        email: string;
        role: string;
    };
}
export declare class WebsocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly jwtService;
    private readonly prisma;
    server: Server;
    private logger;
    constructor(jwtService: JwtService, prisma: PrismaService);
    private connectedClients;
    private userSockets;
    private liveSessionViewers;
    afterInit(server: Server): void;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleJoinLiveSession(client: AuthenticatedSocket, data: {
        sessionId: string;
        role?: 'broadcaster' | 'viewer';
    }): {
        success: boolean;
        sessionId: string;
        role: "broadcaster" | "viewer";
    };
    handleLeaveLiveSession(client: AuthenticatedSocket, data: {
        sessionId: string;
    }): {
        success: boolean;
        sessionId: string;
    };
    handleChatMessage(client: AuthenticatedSocket, data: {
        sessionId: string;
        message: string;
    }): {
        success: boolean;
    };
    handleProductInterest(client: AuthenticatedSocket, data: {
        sessionId: string;
        productId: string;
    }): {
        success: boolean;
    };
    handleLiveSessionStatus(client: AuthenticatedSocket, data: {
        sessionId: string;
        status: string;
    }): {
        success: boolean;
    };
    handleOrderCreated(client: AuthenticatedSocket, data: {
        sessionId: string;
        orderId: string;
    }): {
        success: boolean;
    };
    handleOrderStatusChanged(client: AuthenticatedSocket, data: {
        sessionId: string;
        orderId: string;
        status: string;
        customerId: string;
    }): {
        success: boolean;
    };
    handlePaymentProcessed(client: AuthenticatedSocket, data: {
        sessionId: string;
        orderId: string;
        paymentStatus: string;
        amount: number;
        customerId: string;
    }): {
        success: boolean;
    };
    handleWebRTCOffer(client: AuthenticatedSocket, data: {
        sessionId: string;
        viewerId: string;
        offer: RTCSessionDescriptionInit;
    }): {
        success: boolean;
    };
    handleWebRTCAnswer(client: AuthenticatedSocket, data: {
        sessionId: string;
        viewerId: string;
        answer: RTCSessionDescriptionInit;
    }): {
        success: boolean;
    };
    handleWebRTCIceCandidate(client: AuthenticatedSocket, data: {
        sessionId: string;
        viewerId?: string;
        candidate: RTCIceCandidateInit;
    }): {
        success: boolean;
    };
    handleViewerJoined(client: AuthenticatedSocket, data: {
        sessionId: string;
        viewerId: string;
    }): {
        success: boolean;
    };
    handleViewerLeft(client: AuthenticatedSocket, data: {
        sessionId: string;
        viewerId: string;
    }): {
        success: boolean;
    };
    handleBroadcastStarted(client: AuthenticatedSocket, data: {
        sessionId: string;
    }): {
        success: boolean;
    };
    handleBroadcastEnded(client: AuthenticatedSocket, data: {
        sessionId: string;
    }): {
        success: boolean;
    };
    handleStreamStatusUpdate(client: AuthenticatedSocket, data: {
        sessionId: string;
        status: 'scheduled' | 'live' | 'ended';
        metadata?: any;
    }): {
        success: boolean;
    };
    broadcastToSession(sessionId: string, event: string, data: any): void;
    sendToUser(userId: string, event: string, data: any): void;
    broadcastToAll(event: string, data: any): void;
    getSessionViewerCount(sessionId: string): number;
    getConnectedClientsCount(): number;
}
export {};
