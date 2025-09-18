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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebsocketGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const common_1 = require("@nestjs/common");
const socket_io_1 = require("socket.io");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../shared/database/prisma.service");
let WebsocketGateway = class WebsocketGateway {
    jwtService;
    prisma;
    server;
    logger = new common_1.Logger('WebsocketGateway');
    constructor(jwtService, prisma) {
        this.jwtService = jwtService;
        this.prisma = prisma;
    }
    connectedClients = new Map();
    userSockets = new Map();
    liveSessionViewers = new Map();
    afterInit(server) {
        this.logger.log('🎯 WebSocket Gateway initialized');
        this.logger.log('✅ WebSocket server is ready on namespace /ws');
    }
    async handleConnection(client) {
        this.logger.log(`🎯 Client connected: ${client.id}`);
        try {
            const token = client.handshake.auth?.token || client.handshake.query?.token;
            if (!token) {
                this.logger.warn(`❌ No token provided for client: ${client.id}`);
                client.disconnect();
                return;
            }
            const payload = this.jwtService.verify(token, {
                secret: process.env.JWT_SECRET,
            });
            const user = await this.prisma.user.findUnique({
                where: { id: payload.userId },
                select: {
                    id: true,
                    phone: true,
                    userType: true,
                },
            });
            if (!user) {
                this.logger.warn(`❌ User not found for client: ${client.id}`);
                client.disconnect();
                return;
            }
            client.data.user = user;
            this.connectedClients.set(client.id, client);
            const userSockets = this.userSockets.get(user.id) || [];
            userSockets.push(client.id);
            this.userSockets.set(user.id, userSockets);
            this.logger.log(`✅ User authenticated: ${user.phone} (${user.userType})`);
            this.logger.log(`📊 Total connected clients: ${this.connectedClients.size}`);
        }
        catch (error) {
            this.logger.error(`❌ Authentication failed for client ${client.id}:`, error.message);
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        this.connectedClients.delete(client.id);
        if (client.data.user) {
            const userSockets = this.userSockets.get(client.data.user.id);
            if (userSockets) {
                const index = userSockets.indexOf(client.id);
                if (index > -1) {
                    userSockets.splice(index, 1);
                }
                if (userSockets.length === 0) {
                    this.userSockets.delete(client.data.user.id);
                }
            }
        }
        this.liveSessionViewers.forEach((viewers, sessionId) => {
            if (viewers.has(client.id)) {
                viewers.delete(client.id);
                this.broadcastToSession(sessionId, 'viewer_count', {
                    sessionId,
                    count: viewers.size,
                });
            }
        });
        this.logger.log(`Client disconnected: ${client.id}`);
    }
    handleJoinLiveSession(client, data) {
        const { sessionId, role = 'viewer' } = data;
        if (!this.liveSessionViewers.has(sessionId)) {
            this.liveSessionViewers.set(sessionId, new Set());
        }
        if (role === 'broadcaster') {
            client.data.role = 'broadcaster';
            client.data.sessionId = sessionId;
            this.logger.log(`Broadcaster ${client.data.user?.id} joined session ${sessionId}`);
        }
        else {
            this.liveSessionViewers.get(sessionId)?.add(client.id);
            client.data.role = 'viewer';
            this.logger.log(`Viewer ${client.data.user?.id} joined session ${sessionId}`);
        }
        client.join(`session_${sessionId}`);
        const viewers = this.liveSessionViewers.get(sessionId);
        this.broadcastToSession(sessionId, 'viewer_count', {
            sessionId,
            count: viewers?.size || 0,
        });
        return { success: true, sessionId, role };
    }
    handleLeaveLiveSession(client, data) {
        const { sessionId } = data;
        if (this.liveSessionViewers.has(sessionId)) {
            this.liveSessionViewers.get(sessionId)?.delete(client.id);
            client.leave(`session_${sessionId}`);
            const viewers = this.liveSessionViewers.get(sessionId);
            this.broadcastToSession(sessionId, 'viewer_count', {
                sessionId,
                count: viewers?.size || 0,
            });
        }
        this.logger.log(`User ${client.user.id} left live session ${sessionId}`);
        return { success: true, sessionId };
    }
    handleChatMessage(client, data) {
        const { sessionId, message } = data;
        this.broadcastToSession(sessionId, 'chat_message', {
            sessionId,
            userId: client.user.id,
            userEmail: client.user.email,
            message: message.trim(),
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Chat message from ${client.user.id} in session ${sessionId}`);
        return { success: true };
    }
    handleProductInterest(client, data) {
        const { sessionId, productId } = data;
        this.broadcastToSession(sessionId, 'product_interest', {
            sessionId,
            productId,
            userId: client.user.id,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Product interest from ${client.user.id} for product ${productId}`);
        return { success: true };
    }
    handleLiveSessionStatus(client, data) {
        const { sessionId, status } = data;
        this.broadcastToSession(sessionId, 'session_status', {
            sessionId,
            status,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Live session ${sessionId} status changed to ${status}`);
        return { success: true };
    }
    handleOrderCreated(client, data) {
        const { sessionId, orderId } = data;
        this.broadcastToSession(sessionId, 'new_order', {
            sessionId,
            orderId,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`New order ${orderId} created in session ${sessionId}`);
        return { success: true };
    }
    handleOrderStatusChanged(client, data) {
        const { sessionId, orderId, status, customerId } = data;
        const statusData = {
            sessionId,
            orderId,
            status,
            timestamp: new Date().toISOString(),
        };
        this.broadcastToSession(sessionId, 'order_status_update', statusData);
        this.sendToUser(customerId, 'order_status_update', statusData);
        this.logger.log(`Order ${orderId} status changed to ${status}`);
        return { success: true };
    }
    handlePaymentProcessed(client, data) {
        const { sessionId, orderId, paymentStatus, amount, customerId } = data;
        const paymentData = {
            sessionId,
            orderId,
            paymentStatus,
            amount,
            timestamp: new Date().toISOString(),
        };
        this.broadcastToSession(sessionId, 'payment_processed', paymentData);
        this.sendToUser(customerId, 'payment_processed', paymentData);
        this.logger.log(`Payment processed for order ${orderId}: ${paymentStatus}`);
        return { success: true };
    }
    handleWebRTCOffer(client, data) {
        const { sessionId, viewerId, offer } = data;
        const viewerSockets = Array.from(this.connectedClients.values())
            .filter(socket => socket.data.user?.id === viewerId);
        viewerSockets.forEach(socket => {
            socket.emit('webrtc_offer', {
                sessionId,
                offer,
            });
        });
        this.logger.log(`WebRTC offer sent to viewer ${viewerId} for session ${sessionId}`);
        return { success: true };
    }
    handleWebRTCAnswer(client, data) {
        const { sessionId, viewerId, answer } = data;
        const broadcasterSockets = Array.from(this.connectedClients.values())
            .filter(socket => socket.data.role === 'broadcaster' &&
            socket.data.sessionId === sessionId);
        broadcasterSockets.forEach(socket => {
            socket.emit('webrtc_answer', {
                viewerId,
                answer,
            });
        });
        this.logger.log(`WebRTC answer received from viewer ${viewerId} for session ${sessionId}`);
        return { success: true };
    }
    handleWebRTCIceCandidate(client, data) {
        const { sessionId, viewerId, candidate } = data;
        if (client.data.role === 'broadcaster' && viewerId) {
            const viewerSockets = Array.from(this.connectedClients.values())
                .filter(socket => socket.data.user?.id === viewerId);
            viewerSockets.forEach(socket => {
                socket.emit('webrtc_ice_candidate', {
                    candidate,
                });
            });
        }
        else if (client.data.role === 'viewer') {
            const broadcasterSockets = Array.from(this.connectedClients.values())
                .filter(socket => socket.data.role === 'broadcaster' &&
                socket.data.sessionId === sessionId);
            broadcasterSockets.forEach(socket => {
                socket.emit('webrtc_ice_candidate', {
                    viewerId: client.data.user?.id,
                    candidate,
                });
            });
        }
        this.logger.log(`WebRTC ICE candidate exchanged for session ${sessionId}`);
        return { success: true };
    }
    handleViewerJoined(client, data) {
        const { sessionId, viewerId } = data;
        const broadcasterSockets = Array.from(this.connectedClients.values())
            .filter(socket => socket.data.role === 'broadcaster' &&
            socket.data.sessionId === sessionId);
        broadcasterSockets.forEach(socket => {
            socket.emit('viewer_joined', {
                viewerId,
            });
        });
        this.logger.log(`Viewer ${viewerId} joined session ${sessionId} for WebRTC`);
        return { success: true };
    }
    handleViewerLeft(client, data) {
        const { sessionId, viewerId } = data;
        const broadcasterSockets = Array.from(this.connectedClients.values())
            .filter(socket => socket.data.role === 'broadcaster' &&
            socket.data.sessionId === sessionId);
        broadcasterSockets.forEach(socket => {
            socket.emit('viewer_left', {
                viewerId,
            });
        });
        this.logger.log(`Viewer ${viewerId} left session ${sessionId}`);
        return { success: true };
    }
    handleBroadcastStarted(client, data) {
        const { sessionId } = data;
        this.broadcastToSession(sessionId, 'broadcast_started', {
            sessionId,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Broadcast started for session ${sessionId}`);
        return { success: true };
    }
    handleBroadcastEnded(client, data) {
        const { sessionId } = data;
        this.broadcastToSession(sessionId, 'broadcast_ended', {
            sessionId,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Broadcast ended for session ${sessionId}`);
        return { success: true };
    }
    handleStreamStatusUpdate(client, data) {
        const { sessionId, status, metadata } = data;
        this.broadcastToSession(sessionId, 'session_status', {
            sessionId,
            status,
            metadata,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Stream status updated for session ${sessionId}: ${status}`);
        return { success: true };
    }
    broadcastToSession(sessionId, event, data) {
        this.server.to(`session_${sessionId}`).emit(event, data);
    }
    sendToUser(userId, event, data) {
        const socketIds = this.userSockets.get(userId);
        if (socketIds) {
            socketIds.forEach(socketId => {
                const socket = this.connectedClients.get(socketId);
                if (socket) {
                    socket.emit(event, data);
                }
            });
        }
    }
    broadcastToAll(event, data) {
        this.server.emit(event, data);
    }
    getSessionViewerCount(sessionId) {
        const viewers = this.liveSessionViewers.get(sessionId);
        return viewers ? viewers.size : 0;
    }
    getConnectedClientsCount() {
        return this.connectedClients.size;
    }
};
exports.WebsocketGateway = WebsocketGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], WebsocketGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join_live_session'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleJoinLiveSession", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leave_live_session'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleLeaveLiveSession", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('send_chat_message'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleChatMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('product_interest'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleProductInterest", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('live_session_status'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleLiveSessionStatus", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('order_created'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleOrderCreated", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('order_status_changed'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleOrderStatusChanged", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('payment_processed'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handlePaymentProcessed", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('webrtc_offer'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleWebRTCOffer", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('webrtc_answer'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleWebRTCAnswer", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('webrtc_ice_candidate'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleWebRTCIceCandidate", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('viewer_joined'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleViewerJoined", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('viewer_left'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleViewerLeft", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('broadcast_started'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleBroadcastStarted", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('broadcast_ended'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleBroadcastEnded", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('stream_status_update'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleStreamStatusUpdate", null);
exports.WebsocketGateway = WebsocketGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
            credentials: true,
        },
        namespace: '/ws',
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        prisma_service_1.PrismaService])
], WebsocketGateway);
//# sourceMappingURL=websocket.gateway.js.map