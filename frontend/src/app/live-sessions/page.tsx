'use client';

import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../../contexts/WebSocketContext';
import { useAuth } from '../../contexts/AuthContext';
import { liveSessionsAPI } from '../../lib/api';

interface LiveSession {
  id: string;
  title: string;
  merchantName: string;
  viewerCount: number;
  isActive: boolean;
}

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  message: string;
  timestamp: Date;
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

const LiveSessionsPage: React.FC = () => {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  
  const { socket, isConnected, joinLiveSession, leaveLiveSession, sendChatMessage, showProductInterest, notifyOrderCreated } = useWebSocket();
  const { user } = useAuth();

  // 실제 라이브 세션 데이터 가져오기
  useEffect(() => {
    const fetchLiveSessions = async () => {
      try {
        const response = await liveSessionsAPI.getAll();
        setSessions(response.data);
      } catch (error) {
        console.error('라이브 세션 데이터를 불러오는데 실패했습니다:', error);
        // 에러 발생 시 더미 데이터로 폴백
        const dummySessions: LiveSession[] = [
          {
            id: 'session-1',
            title: '한우 특가 라이브!',
            merchantName: '한우명가',
            viewerCount: 15,
            isActive: true
          },
          {
            id: 'session-2', 
            title: '신선한 수산물 특별 할인',
            merchantName: '바다수산',
            viewerCount: 8,
            isActive: true
          }
        ];
        setSessions(dummySessions);
      }
    };

    fetchLiveSessions();
  }, []);

  // WebSocket 이벤트 리스너 설정
  useEffect(() => {
    if (!socket) return;

    // 채팅 메시지 수신
    socket.on('chat_message', (data) => {
      setChatMessages(prev => [...prev, data]);
    });

    // 시청자 수 업데이트
    socket.on('viewer_count', (data) => {
      if (data.sessionId === selectedSession) {
        setViewerCount(data.count);
      }
    });

    // 세션 상태 업데이트
    socket.on('session_status', (data) => {
      console.log('Session status updated:', data);
    });

    // 상품 관심 알림
    socket.on('product_interest', (data) => {
      console.log('Product interest received:', data);
      // 상인에게만 표시되는 알림
      if (user?.userType === 'merchant') {
        alert(`고객이 상품에 관심을 표시했습니다: ${data.productId}`);
      }
    });

    // 주문 생성 알림
    socket.on('new_order', (data) => {
      console.log('New order received:', data);
      // 상인에게만 표시되는 알림
      if (user?.userType === 'merchant') {
        alert(`새 주문이 생성되었습니다! 주문 ID: ${data.orderId}`);
      }
    });

    return () => {
      socket.off('chat_message');
      socket.off('viewer_count');
      socket.off('session_status');
      socket.off('product_interest');
      socket.off('new_order');
    };
  }, [socket, selectedSession, user]);

  const handleJoinSession = (sessionId: string) => {
    joinLiveSession(sessionId);
    setSelectedSession(sessionId);
    setViewerCount(prev => prev + 1);
  };

  const handleLeaveSession = () => {
    if (selectedSession) {
      leaveLiveSession(selectedSession);
      setSelectedSession(null);
      setChatMessages([]);
      setViewerCount(0);
    }
  };

  const handleSendMessage = () => {
    if (newMessage.trim() && selectedSession) {
      sendChatMessage(selectedSession, newMessage);
      setNewMessage('');
    }
  };

  const handleShowInterest = (productId: string) => {
    if (selectedSession) {
      showProductInterest(selectedSession, productId);
      alert('관심 있음을 표시했습니다! 판매자에게 알림이 전송됩니다.');
    }
  };

  const handleToggleProduct = (productId: string) => {
    setSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleCreateOrder = () => {
    if (selectedProducts.length === 0) {
      alert('주문할 상품을 선택해주세요.');
      return;
    }
    
    if (selectedSession) {
      const orderId = `order-${Date.now()}`;
      notifyOrderCreated(selectedSession, orderId);
      alert(`주문이 생성되었습니다! 주문 ID: ${orderId}`);
      setSelectedProducts([]);
    }
  };

  if (selectedSession) {
    const currentSession = sessions.find(s => s.id === selectedSession);
    
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold">{currentSession?.title}</h1>
              <div className="flex items-center gap-4">
                <span className="text-gray-600">시청자: {viewerCount}명</span>
                <button
                  onClick={handleLeaveSession}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                >
                  나가기
                </button>
              </div>
            </div>

            {/* 라이브 스트리밍 영역 (가상) */}
            <div className="bg-black h-96 rounded-lg mb-6 flex items-center justify-center">
              <span className="text-white text-xl">라이브 스트리밍 영역</span>
            </div>

            {/* 상품 목록 */}
            <div className="bg-white rounded-lg p-4 mb-6">
              <h3 className="font-semibold mb-4">판매 상품</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                  <div key={product.id} className={`border border-gray-200 rounded-lg p-4 ${selectedProducts.includes(product.id) ? 'border-blue-500 bg-blue-50' : ''}`}>
                    <h4 className="font-medium mb-2">{product.name}</h4>
                    <p className="text-gray-600 mb-2">{product.price.toLocaleString()}원</p>
                    <p className="text-sm text-gray-500 mb-3">재고: {product.stock}개</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleShowInterest(product.id)}
                        className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                      >
                        관심 표시
                      </button>
                      <button
                        onClick={() => handleToggleProduct(product.id)}
                        className={`px-3 py-1 rounded border text-sm ${
                          selectedProducts.includes(product.id)
                            ? 'bg-green-500 text-white border-green-500'
                            : 'bg-gray-200 text-gray-700 border-gray-300 hover:bg-gray-300'
                        }`}
                      >
                        {selectedProducts.includes(product.id) ? '선택됨' : '선택'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {selectedProducts.length > 0 && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h3 className="font-semibold text-yellow-800 mb-2">
                    선택된 상품 ({selectedProducts.length}개)
                  </h3>
                  <button
                    onClick={handleCreateOrder}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                  >
                    주문 생성하기
                  </button>
                </div>
              )}
            </div>

            {/* 채팅 영역 */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold mb-4">실시간 채팅</h3>
              
              {/* 채팅 메시지 목록 */}
              <div className="h-48 overflow-y-auto mb-4">
                {chatMessages.map((msg, index) => (
                  <div key={index} className="mb-2">
                    <span className="font-medium">{msg.userEmail}:</span>
                    <span className="ml-2">{msg.message}</span>
                  </div>
                ))}
              </div>

              {/* 메시지 입력 */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="메시지를 입력하세요..."
                  className="flex-1 border border-gray-300 rounded px-3 py-2"
                />
                <button
                  onClick={handleSendMessage}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  전송
                </button>
              </div>
            </div>

            <div className="mt-4 text-sm text-gray-500">
              WebSocket 연결 상태: {isConnected ? '연결됨' : '연결 안됨'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">라이브 세션 목록</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sessions.map((session) => (
            <div key={session.id} className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-2">{session.title}</h2>
              <p className="text-gray-600 mb-2">상인: {session.merchantName}</p>
              <p className="text-gray-600 mb-4">시청자: {session.viewerCount}명</p>
              
              <button
                onClick={() => handleJoinSession(session.id)}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 w-full"
                disabled={!isConnected}
              >
                {isConnected ? '참여하기' : '연결 중...'}
              </button>
              
              {!isConnected && (
                <p className="text-red-500 text-sm mt-2">
                  WebSocket 연결이 필요합니다. 로그인 후 이용해주세요.
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold mb-2">실시간 기능 상태</h3>
          <p>WebSocket 연결: {isConnected ? '✅ 연결됨' : '❌ 연결 안됨'}</p>
          <p>인증 상태: {user ? '✅ 로그인됨' : '❌ 로그인 필요'}</p>
        </div>
      </div>
    </div>
  );
};

export default LiveSessionsPage;