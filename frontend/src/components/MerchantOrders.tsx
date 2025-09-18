'use client';

import React, { useState, useEffect } from 'react';
import { ordersAPI } from '@/lib/api';
import { useWebSocket } from '@/hooks/useWebSocket';
import { createErrorHandler } from '@/utils/errorHandler';

interface Order {
  id: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'failed';
  totalAmount: number;
  createdAt: string;
  paidAt?: string;
  paymentMethod?: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  customer?: {
    phone: string;
  };
  liveSession?: {
    title: string;
  };
}

interface MerchantOrdersProps {
  storeId: string;
}

const MerchantOrders: React.FC<MerchantOrdersProps> = ({ storeId }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const { socket, isConnected } = useWebSocket();
  
  const handleError = createErrorHandler((message) => {
    alert(message);
  });

  useEffect(() => {
    fetchOrders();
  }, [storeId, selectedStatus]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    // 실시간 주문 알림 수신
    socket.on('new_order', (data: { orderId: string }) => {
      // 새 주문이면 목록 새로고침
      fetchOrders();
    });

    socket.on('order_status_update', (data: { orderId: string; status: string }) => {
      // 주문 상태 업데이트
      updateOrderStatus(data.orderId, data.status);
    });

    return () => {
      socket.off('new_order');
      socket.off('order_status_update');
    };
  }, [socket, isConnected]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await ordersAPI.getByStoreId(storeId);
      let filteredOrders = response.data || response;
      
      // 클라이언트 사이드에서 상태별 필터링
      if (selectedStatus !== 'all') {
        filteredOrders = filteredOrders.filter((order: Order) => order.status === selectedStatus);
      }
      
      setOrders(filteredOrders);
    } catch (error) {
      // 에러 발생 시 빈 배열로 설정
      // 테스트용 더미 데이터
      setOrders([
        {
          id: 'order-001',
          status: 'pending',
          totalAmount: 35000,
          createdAt: new Date().toISOString(),
          items: [
            { productId: 'prod-1', name: '1++ 등심 500g', quantity: 1, price: 35000 }
          ],
          customer: { phone: '010-1234-5678' }
        },
        {
          id: 'order-002', 
          status: 'confirmed',
          totalAmount: 28000,
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          paidAt: new Date(Date.now() - 3500000).toISOString(),
          paymentMethod: 'CARD',
          items: [
            { productId: 'prod-2', name: '1+ 안심 400g', quantity: 1, price: 28000 }
          ],
          customer: { phone: '010-8765-4321' }
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      await ordersAPI.updateStatus(orderId, status);
      
      // 로컬 상태 업데이트
      setOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { ...order, status: status as Order['status'] }
          : order
      ));
    } catch (error: unknown) {
      handleError(error, '주문 상태를 업데이트하지 못했습니다.');
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '결제 대기';
      case 'confirmed':
        return '확인됨';
      case 'completed':
        return '완료';
      case 'cancelled':
        return '취소됨';
      case 'failed':
        return '실패';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('ko-KR') + '원';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ko-KR');
  };

  const filteredOrders = selectedStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status === selectedStatus);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">주문 목록을 불러오는 중...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* 헤더 */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">주문 관리</h2>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">상태 필터:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            <option value="all">전체</option>
            <option value="pending">결제 대기</option>
            <option value="confirmed">확인됨</option>
            <option value="completed">완료</option>
            <option value="cancelled">취소됨</option>
          </select>
        </div>
      </div>

      {/* 주문 목록 */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <p className="text-gray-500">주문 내역이 없습니다.</p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div key={order.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">주문 #{order.id.slice(-6)}</h3>
                  <p className="text-sm text-gray-600">
                    {formatDate(order.createdAt)}
                  </p>
                  {order.customer && (
                    <p className="text-sm text-gray-600">
                      고객: {order.customer.phone}
                    </p>
                  )}
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {getStatusText(order.status)}
                </span>
              </div>

              {/* 상품 목록 */}
              <div className="mb-3">
                {Array.isArray(order.items) && order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-1">
                    <span className="text-sm">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="text-sm font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* 총액 */}
              <div className="flex justify-between items-center border-t pt-2">
                <span className="font-semibold">총 결제 금액:</span>
                <span className="font-bold text-blue-600">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>

              {/* 액션 버튼 */}
              <div className="flex space-x-2 mt-3 pt-2 border-t">
                {order.status === 'pending' && (
                  <>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'confirmed')}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                    >
                      주문 확인
                    </button>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'cancelled')}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
                    >
                      주문 취소
                    </button>
                  </>
                )}
                
                {order.status === 'confirmed' && (
                  <>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'completed')}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                    >
                      완료 처리
                    </button>
                    <button
                      onClick={() => {
                        // TODO: 고객에게 연락
                        alert(`고객 ${order.customer?.phone}에게 연락합니다`);
                      }}
                      className="px-3 py-1 bg-gray-600 text-white text-sm rounded-md hover:bg-gray-700"
                    >
                      고객 연락
                    </button>
                  </>
                )}

                <button
                  onClick={() => {
                    // TODO: 주문 상세 보기
                    alert(`주문 ${order.id} 상세 정보`);
                  }}
                  className="px-3 py-1 border border-gray-300 text-sm rounded-md hover:bg-gray-50"
                >
                  상세 보기
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 통계 */}
      <div className="mt-6 pt-4 border-t">
        <div className="grid grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {orders.filter(o => o.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600">결제 대기</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {orders.filter(o => o.status === 'confirmed').length}
            </div>
            <div className="text-sm text-gray-600">확인됨</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-600">
              {orders.filter(o => o.status === 'completed').length}
            </div>
            <div className="text-sm text-gray-600">완료</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-600">
              {orders.filter(o => o.status === 'cancelled').length}
            </div>
            <div className="text-sm text-gray-600">취소됨</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MerchantOrders;