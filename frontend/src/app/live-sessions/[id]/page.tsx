'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useWebSocket } from '../../../contexts/WebSocketContext';
import { useAuth } from '../../../contexts/AuthContext';
import { liveSessionsAPI } from '../../../lib/api';
import OrderForm from '../../../components/OrderForm';

interface LiveSession {
  id: string;
  title: string;
  description: string;
  merchantName: string;
  merchantId: string;
  scheduledAt: string;
  status: 'scheduled' | 'live' | 'ended';
  viewerCount: number;
  products: Product[];
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  imageUrl: string;
}

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  message: string;
  timestamp: string;
}

const LiveSessionDetailPage: React.FC = () => {
  const params = useParams();
  const sessionId = params.id as string;
  
  const [session, setSession] = useState<LiveSession | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // WebRTC 관련 상태
  const [isStreamConnected, setIsStreamConnected] = useState(false);
  const [streamError, setStreamError] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  
  const { socket, isConnected, joinLiveSession, leaveLiveSession, sendChatMessage, showProductInterest } = useWebSocket();
  const { user } = useAuth();

  // 라이브 세션 데이터 가져오기
  useEffect(() => {
    const fetchLiveSession = async () => {
      try {
        setIsLoading(true);
        const response = await liveSessionsAPI.getById(sessionId);
        setSession(response);
        setViewerCount(response.viewerCount || 0);
      } catch (error) {
        console.error('라이브 세션 데이터를 불러오는데 실패했습니다:', error);
        // 에러 발생 시 더미 데이터로 폴백
        const dummySession: LiveSession = {
          id: sessionId,
          title: '한우 특가 라이브!',
          description: '프리미엄 한우를 특별한 가격으로 만나보세요!',
          merchantName: '한우명가',
          merchantId: 'merchant-1',
          scheduledAt: new Date().toISOString(),
          status: 'live',
          viewerCount: 15,
          products: [
            {
              id: 'product-1',
              name: '1++ 등심 500g',
              price: 35000,
              stock: 20,
              description: '최고급 1++ 등심',
              imageUrl: '/api/placeholder/300/200'
            },
            {
              id: 'product-2',
              name: '1+ 안심 400g',
              price: 28000,
              stock: 15,
              description: '부드러운 1+ 안심',
              imageUrl: '/api/placeholder/300/200'
            }
          ]
        };
        setSession(dummySession);
        setViewerCount(15);
      } finally {
        setIsLoading(false);
      }
    };

    if (sessionId) {
      fetchLiveSession();
    }
  }, [sessionId]);

  // WebSocket 연결 및 세션 참여
  useEffect(() => {
    if (isConnected && sessionId) {
      joinLiveSession(sessionId);
    }

    return () => {
      if (sessionId) {
        leaveLiveSession(sessionId);
      }
    };
  }, [isConnected, sessionId, joinLiveSession, leaveLiveSession]);

  // WebSocket 이벤트 리스너 설정
  useEffect(() => {
    if (!socket) return;

    // 채팅 메시지 수신
    socket.on('chat_message', (data: ChatMessage) => {
      setChatMessages(prev => [...prev, data]);
    });

    // 시청자 수 업데이트
    socket.on('viewer_count', (data: { sessionId: string; count: number }) => {
      if (data.sessionId === sessionId) {
        setViewerCount(data.count);
      }
    });

    // 세션 상태 업데이트
    socket.on('session_status', (data: { sessionId: string; status: string }) => {
      if (data.sessionId === sessionId && session) {
        setSession(prev => prev ? { ...prev, status: data.status as any } : null);
      }
    });

    // WebRTC 시그널링 이벤트
    socket.on('webrtc_offer', handleWebRTCOffer);
    socket.on('webrtc_answer', handleWebRTCAnswer);
    socket.on('webrtc_ice_candidate', handleICECandidate);
    socket.on('broadcast_started', handleBroadcastStarted);
    socket.on('broadcast_ended', handleBroadcastEnded);

    return () => {
      socket.off('chat_message');
      socket.off('viewer_count');
      socket.off('session_status');
      socket.off('webrtc_offer');
      socket.off('webrtc_answer');
      socket.off('webrtc_ice_candidate');
      socket.off('broadcast_started');
      socket.off('broadcast_ended');
      socket.off('session_status');
    };
  }, [socket, sessionId, session]);

  // WebRTC 피어 연결 생성
  const createPeerConnection = (): RTCPeerConnection => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });

    // 원격 스트림 수신
    pc.ontrack = (event) => {
      console.log('Received remote stream:', event.streams[0]);
      if (videoRef.current && event.streams[0]) {
        videoRef.current.srcObject = event.streams[0];
        setIsStreamConnected(true);
        setStreamError('');
      }
    };

    // ICE candidate 처리
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('webrtc_ice_candidate', {
          sessionId,
          viewerId: user?.id,
          candidate: event.candidate
        });
      }
    };

    // 연결 상태 모니터링
    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      if (pc.connectionState === 'connected') {
        setIsStreamConnected(true);
        setStreamError('');
      } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        setIsStreamConnected(false);
        setStreamError('스트림 연결이 끊어졌습니다.');
      }
    };

    return pc;
  };

  // WebRTC 시그널링 핸들러들
  const handleWebRTCOffer = async (data: { sessionId: string; offer: RTCSessionDescriptionInit }) => {
    if (data.sessionId !== sessionId) return;

    console.log('Received WebRTC offer:', data);
    
    try {
      if (!peerConnection.current) {
        peerConnection.current = createPeerConnection();
      }

      await peerConnection.current.setRemoteDescription(data.offer);
      const answer = await peerConnection.current.createAnswer();
      await peerConnection.current.setLocalDescription(answer);

      if (socket) {
        socket.emit('webrtc_answer', {
          sessionId,
          viewerId: user?.id,
          answer
        });
      }
    } catch (error) {
      console.error('Failed to handle WebRTC offer:', error);
      setStreamError('스트림 연결에 실패했습니다.');
    }
  };

  const handleWebRTCAnswer = async (data: { viewerId: string; answer: RTCSessionDescriptionInit }) => {
    console.log('Received WebRTC answer:', data);
    // 시청자는 answer를 받지 않으므로 빈 함수
  };

  const handleICECandidate = async (data: { sessionId: string; candidate: RTCIceCandidateInit }) => {
    if (data.sessionId !== sessionId) return;

    console.log('Received ICE candidate:', data);
    
    try {
      if (peerConnection.current && data.candidate) {
        await peerConnection.current.addIceCandidate(new RTCIceCandidate(data.candidate));
      }
    } catch (error) {
      console.error('Failed to add ICE candidate:', error);
    }
  };

  const handleBroadcastStarted = (data: { sessionId: string }) => {
    if (data.sessionId === sessionId) {
      console.log('Broadcast started for session:', sessionId);
      // 시청자에게 새 시청자 참여 알림
      if (socket && user) {
        socket.emit('viewer_joined', {
          sessionId,
          viewerId: user.id
        });
      }
    }
  };

  const handleBroadcastEnded = (data: { sessionId: string }) => {
    if (data.sessionId === sessionId) {
      console.log('Broadcast ended for session:', sessionId);
      setIsStreamConnected(false);
      if (peerConnection.current) {
        peerConnection.current.close();
        peerConnection.current = null;
      }
    }
  };

  const handleBroadcastStartedOld = (data: { sessionId: string }) => {
    if (data.sessionId === sessionId) {
      console.log('Broadcast started, attempting to connect...');
      // 방송이 시작되면 시청자로 참여
      if (socket && user) {
        // 약간의 지연 후 연결 시도 (방송자가 준비될 시간)
        setTimeout(() => {
          socket.emit('viewer_joined', { sessionId, viewerId: user.id });
        }, 1000);
      }
    }
  };



  const handleSendMessage = () => {
    if (newMessage.trim() && sessionId) {
      sendChatMessage(sessionId, newMessage);
      setNewMessage('');
    }
  };

  const handleShowInterest = (productId: string) => {
    if (sessionId) {
      showProductInterest(sessionId, productId);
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

  const handleShowOrderForm = () => {
    setShowOrderForm(true);
  };

  const handleCloseOrderForm = () => {
    setShowOrderForm(false);
  };

  const handleOrderCreated = () => {
    setShowOrderForm(false);
    setSelectedProducts([]);
    // 주문 생성 후 필요한 추가 작업
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('ko-KR') + '원';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">로딩 중...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-red-600">라이브 세션을 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto p-6">
        {/* 헤더 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{session.title}</h1>
              <p className="text-gray-600 mt-2">{session.description}</p>
              <div className="flex items-center gap-4 mt-4">
                <span className="text-sm text-gray-500">판매자: {session.merchantName}</span>
                <span className="text-sm text-gray-500">
                  상태: {session.status === 'live' ? '라이브 중' : session.status === 'scheduled' ? '예정됨' : '종료됨'}
                </span>
                <span className="text-sm text-gray-500">시청자: {viewerCount}명</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {session.status === 'live' && (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-red-600 font-semibold">LIVE</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 라이브 스트리밍 및 채팅 */}
          <div className="lg:col-span-2">
            {/* 라이브 스트리밍 영역 */}
            <div className="bg-black rounded-lg mb-6 h-96 relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover rounded-lg"
                onLoadedMetadata={() => console.log('Video metadata loaded')}
                onError={(e) => console.error('Video error:', e)}
              />
              
              {/* 스트림 상태 오버레이 */}
              {!isStreamConnected && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75 rounded-lg">
                  <div className="text-center text-white">
                    {streamError ? (
                      <div>
                        <div className="text-xl mb-2">⚠️</div>
                        <div className="text-lg">{streamError}</div>
                        <div className="text-sm mt-2 text-gray-300">
                          방송이 시작되면 자동으로 연결됩니다
                        </div>
                      </div>
                    ) : session?.status === 'live' ? (
                      <div>
                        <div className="text-xl mb-2">📡</div>
                        <div className="text-lg">스트림 연결 중...</div>
                        <div className="animate-spin w-6 h-6 border-2 border-white border-t-transparent rounded-full mx-auto mt-2"></div>
                      </div>
                    ) : (
                      <div>
                        <div className="text-xl mb-2">📺</div>
                        <div className="text-lg">방송 대기 중</div>
                        <div className="text-sm mt-2 text-gray-300">
                          {session?.status === 'scheduled' ? '곧 방송이 시작됩니다' : '방송이 종료되었습니다'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* 라이브 표시 */}
              {isStreamConnected && session?.status === 'live' && (
                <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  LIVE
                </div>
              )}
              
              {/* 시청자 수 표시 */}
              {session?.status === 'live' && (
                <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                  👥 {viewerCount}명 시청 중
                </div>
              )}
            </div>

            {/* 채팅 영역 */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">실시간 채팅</h2>
              
              {/* 채팅 메시지 목록 */}
              <div className="h-64 overflow-y-auto mb-4 border rounded-lg p-4 bg-gray-50">
                {chatMessages.map((message, index) => (
                  <div key={index} className="mb-2">
                    <div className="flex items-start gap-2">
                      <span className="font-semibold text-blue-600">{message.userName}:</span>
                      <span className="text-gray-800">{message.message}</span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
                {chatMessages.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    아직 채팅 메시지가 없습니다. 첫 번째 메시지를 남겨보세요!
                  </div>
                )}
              </div>

              {/* 메시지 입력 */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="메시지를 입력하세요..."
                  className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  전송
                </button>
              </div>
            </div>
          </div>

          {/* 상품 목록 및 정보 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">판매 상품</h2>
              
              {(session.products || []).map((product) => (
                <div key={product.id} className="border rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                      <span className="text-sm text-gray-500">이미지</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{product.name}</h3>
                      <p className="text-gray-600 text-sm mt-1">{product.description}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-lg font-bold text-blue-600">
                          {formatPrice(product.price)}
                        </span>
                        <span className="text-sm text-gray-500">
                          재고: {product.stock}개
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleShowInterest(product.id)}
                      className="flex-1 bg-yellow-500 text-white px-3 py-2 rounded text-sm hover:bg-yellow-600"
                    >
                      관심 표시
                    </button>
                    <button
                      onClick={() => handleToggleProduct(product.id)}
                      className={`flex-1 px-3 py-2 rounded text-sm ${
                        selectedProducts.includes(product.id)
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {selectedProducts.includes(product.id) ? '선택됨' : '선택'}
                    </button>
                  </div>
                </div>
              ))}

              {(session.products || []).length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  등록된 상품이 없습니다.
                </div>
              )}

              {/* 선택된 상품 요약 */}
              {selectedProducts.length > 0 && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">선택된 상품</h3>
                  <ul className="text-sm text-blue-800">
                    {selectedProducts.map(productId => {
                      const product = (session.products || []).find(p => p.id === productId);
                      return product ? (
                        <li key={productId} className="flex justify-between">
                          <span>{product.name}</span>
                          <span>{formatPrice(product.price)}</span>
                        </li>
                      ) : null;
                    })}
                  </ul>
                  <div className="mt-3 pt-2 border-t border-blue-200">
                    <button 
                      onClick={handleShowOrderForm}
                      className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
                    >
                      주문하기
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 주문 폼 모달 */}
        {showOrderForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">주문하기</h2>
                  <button
                    onClick={handleCloseOrderForm}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
                <OrderForm
                  sessionId={sessionId}
                  storeId={session.merchantId}
                  products={session.products.filter(p => selectedProducts.includes(p.id))}
                  onOrderCreated={handleOrderCreated}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveSessionDetailPage;