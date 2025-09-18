'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface WebSocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinLiveSession: (sessionId: string) => void;
  leaveLiveSession: (sessionId: string) => void;
  sendChatMessage: (sessionId: string, message: string) => void;
  showProductInterest: (sessionId: string, productId: string) => void;
  notifyOrderCreated: (sessionId: string, orderId: string) => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

interface WebSocketProviderProps {
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // localStorage에서 토큰 가져오기
      const token = localStorage.getItem('accessToken');
      
      if (token) {
        // WebSocket 연결 설정
        const newSocket = io('http://localhost:3000', {
          path: '/ws/socket.io',
          auth: {
            token: token
          },
          transports: ['websocket', 'polling']
        });

      newSocket.on('connect', () => {
        console.log('WebSocket connected');
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connected', (data) => {
        console.log('WebSocket authenticated:', data);
      });

      newSocket.on('error', (error) => {
        console.error('WebSocket error:', error);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }
}, [user]);

  const joinLiveSession = (sessionId: string) => {
    if (socket) {
      socket.emit('join_live_session', { sessionId });
    }
  };

  const leaveLiveSession = (sessionId: string) => {
    if (socket) {
      socket.emit('leave_live_session', { sessionId });
    }
  };

  const sendChatMessage = (sessionId: string, message: string) => {
    if (socket) {
      socket.emit('send_chat_message', { sessionId, message });
    }
  };

  const showProductInterest = (sessionId: string, productId: string) => {
    if (socket) {
      socket.emit('product_interest', { sessionId, productId });
    }
  };

  const notifyOrderCreated = (sessionId: string, orderId: string) => {
    if (socket) {
      socket.emit('order_created', { sessionId, orderId });
    }
  };

  const value: WebSocketContextType = {
    socket,
    isConnected,
    joinLiveSession,
    leaveLiveSession,
    sendChatMessage,
    showProductInterest,
    notifyOrderCreated
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};