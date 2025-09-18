'use client';

import { useState, useEffect } from 'react';
import { ordersAPI } from '../lib/api';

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
  store?: {
    name: string;
    address: string;
  };
}

interface OrderStatusProps {
  orderId: string;
  onClose?: () => void;
}

const OrderStatus: React.FC<OrderStatusProps> = ({ orderId, onClose }) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setIsLoading(true);
        const response = await ordersAPI.getById(orderId);
        setOrder(response);
      } catch (err) {
        console.error('주문 정보를 불러오는데 실패했습니다:', err);
        setError('주문 정보를 불러올 수 없습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '결제 대기 중';
      case 'confirmed':
        return '주문 확인됨';
      case 'completed':
        return '주문 완료';
      case 'cancelled':
        return '주문 취소됨';
      case 'failed':
        return '결제 실패';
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

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">주문 정보를 불러오는 중...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-8">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-8">
          <p className="text-gray-600">주문 정보를 찾을 수 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
      {/* 헤더 */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">주문 상세 정보</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ×
          </button>
        )}
      </div>

      {/* 주문 상태 */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-lg font-semibold">주문 상태</span>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
            {getStatusText(order.status)}
          </span>
        </div>
        
        {order.paidAt && (
          <p className="text-sm text-gray-600">
            결제 완료: {formatDate(order.paidAt)}
          </p>
        )}
        
        {order.paymentMethod && (
          <p className="text-sm text-gray-600">
            결제 방법: {order.paymentMethod === 'CARD' ? '카드' : '계좌이체'}
          </p>
        )}
      </div>

      {/* 주문 정보 */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">주문 정보</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">주문 번호:</span>
            <span className="ml-2 font-medium">{order.id}</span>
          </div>
          <div>
            <span className="text-gray-600">주문 일시:</span>
            <span className="ml-2 font-medium">{formatDate(order.createdAt)}</span>
          </div>
          <div>
            <span className="text-gray-600">총 결제 금액:</span>
            <span className="ml-2 font-medium text-blue-600">
              {formatPrice(order.totalAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* 상품 목록 */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">주문 상품</h3>
        <div className="space-y-3">
          {Array.isArray(order.items) && order.items.map((item, index) => (
            <div key={index} className="flex justify-between items-center py-2 border-b">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-600">
                  {formatPrice(item.price)} × {item.quantity}개
                </p>
              </div>
              <span className="font-medium">
                {formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 상점 정보 */}
      {order.store && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">판매자 정보</h3>
          <div className="text-sm">
            <p className="font-medium">{order.store.name}</p>
            <p className="text-gray-600">{order.store.address}</p>
          </div>
        </div>
      )}

      {/* 액션 버튼 */}
      <div className="flex space-x-3 pt-4 border-t">
        <button
          onClick={() => window.location.reload()}
          className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
        >
          새로고침
        </button>
        
        {order.status === 'pending' && (
          <button
            onClick={() => {
              // TODO: 결제 페이지로 이동
              alert('결제 페이지로 이동합니다');
            }}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            결제하기
          </button>
        )}
        
        {order.status === 'confirmed' && (
          <button
            onClick={() => {
              // TODO: 주문 취소 기능
              alert('주문 취소 기능을 구현해주세요');
            }}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            주문 취소
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderStatus;