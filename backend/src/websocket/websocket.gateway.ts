import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../shared/database/prisma.service';

interface AuthenticatedSocket extends Socket {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

@WebSocketGateway({
  cors: {
    origin: '*', // 프로덕션에서는 특정 도메인으로 제한
    methods: ['GET', 'POST'],
    credentials: true,
  },
  namespace: '/ws',
})
export class WebsocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('WebsocketGateway');

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  // 연결된 클라이언트 맵
  private connectedClients: Map<string, Socket> = new Map();
  // 사용자별 연결된 소켓 맵
  private userSockets: Map<string, string[]> = new Map();
  // 라이브 세션별 시청자 맵
  private liveSessionViewers: Map<string, Set<string>> = new Map();

  afterInit(server: Server) {
    this.logger.log('🎯 WebSocket Gateway initialized');
    this.logger.log('✅ WebSocket server is ready on namespace /ws');
  }

  async handleConnection(client: Socket) {
    this.logger.log(`🎯 Client connected: ${client.id}`);
    
    try {
      // Extract JWT token from handshake auth or query
      const token = client.handshake.auth?.token || client.handshake.query?.token;
      
      if (!token) {
        this.logger.warn(`❌ No token provided for client: ${client.id}`);
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET,
      });

      // Get user from database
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

      // Set authenticated user data
      client.data.user = user;
      this.connectedClients.set(client.id, client);
      
      // Add to user sockets map
      const userSockets = this.userSockets.get(user.id) || [];
      userSockets.push(client.id);
      this.userSockets.set(user.id, userSockets);
      
      this.logger.log(`✅ User authenticated: ${user.phone} (${user.userType})`);
      this.logger.log(`📊 Total connected clients: ${this.connectedClients.size}`);
      
    } catch (error) {
      this.logger.error(`❌ Authentication failed for client ${client.id}:`, error.message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    
    // 사용자별 소켓 관리에서 제거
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

    // 모든 라이브 세션에서 시청자 제거
    this.liveSessionViewers.forEach((viewers, sessionId) => {
      if (viewers.has(client.id)) {
        viewers.delete(client.id);
        // 세션에 대한 시청자 수 브로드캐스트
        this.broadcastToSession(sessionId, 'viewer_count', {
          sessionId,
          count: viewers.size,
        });
      }
    });

    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_live_session')
  handleJoinLiveSession(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string; role?: 'broadcaster' | 'viewer' },
  ) {
    const { sessionId, role = 'viewer' } = data;
    
    if (!this.liveSessionViewers.has(sessionId)) {
      this.liveSessionViewers.set(sessionId, new Set());
    }
    
    // 방송자인 경우 별도 처리
    if (role === 'broadcaster') {
      client.data.role = 'broadcaster';
      client.data.sessionId = sessionId;
      this.logger.log(`Broadcaster ${client.data.user?.id} joined session ${sessionId}`);
    } else {
      // 시청자인 경우
      this.liveSessionViewers.get(sessionId)?.add(client.id);
      client.data.role = 'viewer';
      this.logger.log(`Viewer ${client.data.user?.id} joined session ${sessionId}`);
    }
    
    client.join(`session_${sessionId}`);
    
    // 시청자 수 브로드캐스트 (방송자는 제외)
    const viewers = this.liveSessionViewers.get(sessionId);
    this.broadcastToSession(sessionId, 'viewer_count', {
      sessionId,
      count: viewers?.size || 0,
    });

    return { success: true, sessionId, role };
  }

  @SubscribeMessage('leave_live_session')
  handleLeaveLiveSession(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string },
  ) {
    const { sessionId } = data;
    
    if (this.liveSessionViewers.has(sessionId)) {
      this.liveSessionViewers.get(sessionId)?.delete(client.id);
      client.leave(`session_${sessionId}`);
      
      // 시청자 수 브로드캐스트
      const viewers = this.liveSessionViewers.get(sessionId);
      this.broadcastToSession(sessionId, 'viewer_count', {
        sessionId,
        count: viewers?.size || 0,
      });
    }

    this.logger.log(`User ${client.user.id} left live session ${sessionId}`);
    return { success: true, sessionId };
  }

  @SubscribeMessage('send_chat_message')
  handleChatMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string; message: string },
  ) {
    const { sessionId, message } = data;
    
    // 채팅 메시지 브로드캐스트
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

  @SubscribeMessage('product_interest')
  handleProductInterest(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string; productId: string },
  ) {
    const { sessionId, productId } = data;
    
    // 상품 관심 알림 (판매자에게만 전송)
    this.broadcastToSession(sessionId, 'product_interest', {
      sessionId,
      productId,
      userId: client.user.id,
      timestamp: new Date().toISOString(),
    });

    this.logger.log(`Product interest from ${client.user.id} for product ${productId}`);
    return { success: true };
  }

  @SubscribeMessage('live_session_status')
  handleLiveSessionStatus(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string; status: string },
  ) {
    const { sessionId, status } = data;
    
    // 라이브 세션 상태 변경 알림
    this.broadcastToSession(sessionId, 'session_status', {
      sessionId,
      status,
      timestamp: new Date().toISOString(),
    });

    this.logger.log(`Live session ${sessionId} status changed to ${status}`);
    return { success: true };
  }

  @SubscribeMessage('order_created')
  handleOrderCreated(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string; orderId: string },
  ) {
    const { sessionId, orderId } = data;
    
    // 주문 생성 알림 (판매자에게만 전송)
    this.broadcastToSession(sessionId, 'new_order', {
      sessionId,
      orderId,
      timestamp: new Date().toISOString(),
    });

    this.logger.log(`New order ${orderId} created in session ${sessionId}`);
    return { success: true };
  }

  @SubscribeMessage('order_status_changed')
  handleOrderStatusChanged(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { 
      sessionId: string; 
      orderId: string; 
      status: string;
      customerId: string;
    },
  ) {
    const { sessionId, orderId, status, customerId } = data;
    
    // 주문 상태 변경 알림 (판매자와 주문자에게 전송)
    const statusData = {
      sessionId,
      orderId,
      status,
      timestamp: new Date().toISOString(),
    };

    // 판매자에게 알림
    this.broadcastToSession(sessionId, 'order_status_update', statusData);
    
    // 주문자에게 개별 알림
    this.sendToUser(customerId, 'order_status_update', statusData);

    this.logger.log(`Order ${orderId} status changed to ${status}`);
    return { success: true };
  }

  @SubscribeMessage('payment_processed')
  handlePaymentProcessed(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { 
      sessionId: string; 
      orderId: string; 
      paymentStatus: string;
      amount: number;
      customerId: string;
    },
  ) {
    const { sessionId, orderId, paymentStatus, amount, customerId } = data;
    
    // 결제 처리 알림 (판매자와 주문자에게 전송)
    const paymentData = {
      sessionId,
      orderId,
      paymentStatus,
      amount,
      timestamp: new Date().toISOString(),
    };

    // 판매자에게 알림
    this.broadcastToSession(sessionId, 'payment_processed', paymentData);
    
    // 주문자에게 개별 알림
    this.sendToUser(customerId, 'payment_processed', paymentData);

    this.logger.log(`Payment processed for order ${orderId}: ${paymentStatus}`);
    return { success: true };
  }

  // WebRTC 시그널링 이벤트들
  @SubscribeMessage('webrtc_offer')
  handleWebRTCOffer(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: {
      sessionId: string;
      viewerId: string;
      offer: RTCSessionDescriptionInit;
    },
  ) {
    const { sessionId, viewerId, offer } = data;
    
    // 방송자가 특정 시청자에게 offer 전송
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

  @SubscribeMessage('webrtc_answer')
  handleWebRTCAnswer(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: {
      sessionId: string;
      viewerId: string;
      answer: RTCSessionDescriptionInit;
    },
  ) {
    const { sessionId, viewerId, answer } = data;
    
    // 시청자가 방송자에게 answer 전송
    const broadcasterSockets = Array.from(this.connectedClients.values())
      .filter(socket => 
        socket.data.role === 'broadcaster' && 
        socket.data.sessionId === sessionId
      );
    
    broadcasterSockets.forEach(socket => {
      socket.emit('webrtc_answer', {
        viewerId,
        answer,
      });
    });

    this.logger.log(`WebRTC answer received from viewer ${viewerId} for session ${sessionId}`);
    return { success: true };
  }

  @SubscribeMessage('webrtc_ice_candidate')
  handleWebRTCIceCandidate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: {
      sessionId: string;
      viewerId?: string;
      candidate: RTCIceCandidateInit;
    },
  ) {
    const { sessionId, viewerId, candidate } = data;
    
    if (client.data.role === 'broadcaster' && viewerId) {
      // 방송자에서 시청자로 ICE candidate 전송
      const viewerSockets = Array.from(this.connectedClients.values())
        .filter(socket => socket.data.user?.id === viewerId);
      
      viewerSockets.forEach(socket => {
        socket.emit('webrtc_ice_candidate', {
          candidate,
        });
      });
    } else if (client.data.role === 'viewer') {
      // 시청자에서 방송자로 ICE candidate 전송
      const broadcasterSockets = Array.from(this.connectedClients.values())
        .filter(socket => 
          socket.data.role === 'broadcaster' && 
          socket.data.sessionId === sessionId
        );
      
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

  @SubscribeMessage('viewer_joined')
  handleViewerJoined(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: {
      sessionId: string;
      viewerId: string;
    },
  ) {
    const { sessionId, viewerId } = data;
    
    // 방송자에게 새 시청자 참여 알림
    const broadcasterSockets = Array.from(this.connectedClients.values())
      .filter(socket => 
        socket.data.role === 'broadcaster' && 
        socket.data.sessionId === sessionId
      );
    
    broadcasterSockets.forEach(socket => {
      socket.emit('viewer_joined', {
        viewerId,
      });
    });

    this.logger.log(`Viewer ${viewerId} joined session ${sessionId} for WebRTC`);
    return { success: true };
  }

  @SubscribeMessage('viewer_left')
  handleViewerLeft(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: {
      sessionId: string;
      viewerId: string;
    },
  ) {
    const { sessionId, viewerId } = data;
    
    // 방송자에게 시청자 떠남 알림
    const broadcasterSockets = Array.from(this.connectedClients.values())
      .filter(socket => 
        socket.data.role === 'broadcaster' && 
        socket.data.sessionId === sessionId
      );
    
    broadcasterSockets.forEach(socket => {
      socket.emit('viewer_left', {
        viewerId,
      });
    });

    this.logger.log(`Viewer ${viewerId} left session ${sessionId}`);
    return { success: true };
  }

  // 스트림 상태 동기화 이벤트들
  @SubscribeMessage('broadcast_started')
  handleBroadcastStarted(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: {
      sessionId: string;
    },
  ) {
    const { sessionId } = data;
    
    // 모든 시청자에게 방송 시작 알림
    this.broadcastToSession(sessionId, 'broadcast_started', {
      sessionId,
      timestamp: new Date().toISOString(),
    });

    this.logger.log(`Broadcast started for session ${sessionId}`);
    return { success: true };
  }

  @SubscribeMessage('broadcast_ended')
  handleBroadcastEnded(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: {
      sessionId: string;
    },
  ) {
    const { sessionId } = data;
    
    // 모든 시청자에게 방송 종료 알림
    this.broadcastToSession(sessionId, 'broadcast_ended', {
      sessionId,
      timestamp: new Date().toISOString(),
    });

    this.logger.log(`Broadcast ended for session ${sessionId}`);
    return { success: true };
  }

  @SubscribeMessage('stream_status_update')
  handleStreamStatusUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: {
      sessionId: string;
      status: 'scheduled' | 'live' | 'ended';
      metadata?: any;
    },
  ) {
    const { sessionId, status, metadata } = data;
    
    // 세션 상태 업데이트를 모든 참여자에게 브로드캐스트
    this.broadcastToSession(sessionId, 'session_status', {
      sessionId,
      status,
      metadata,
      timestamp: new Date().toISOString(),
    });

    this.logger.log(`Stream status updated for session ${sessionId}: ${status}`);
    return { success: true };
  }

  // 특정 세션에 브로드캐스트
  broadcastToSession(sessionId: string, event: string, data: any) {
    this.server.to(`session_${sessionId}`).emit(event, data);
  }

  // 특정 사용자에게 메시지 전송
  sendToUser(userId: string, event: string, data: any) {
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

  // 전체 브로드캐스트
  broadcastToAll(event: string, data: any) {
    this.server.emit(event, data);
  }

  // 특정 세션의 시청자 수 가져오기
  getSessionViewerCount(sessionId: string): number {
    const viewers = this.liveSessionViewers.get(sessionId);
    return viewers ? viewers.size : 0;
  }

  // 연결된 모든 클라이언트 수 가져오기
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }
}