'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface Order {
  id: string;
  orderNumber: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  totalAmount: number;
  orderDate: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
}

export default function CustomerOrdersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.userType !== 'customer')) {
      router.push('/auth/login');
      return;
    }

    // TODO: API 호출로 고객의 주문 내역 가져오기
    const fetchOrders = async () => {
      try {
        // 임시 데이터
        setOrders([
          {
            id: '1',
            orderNumber: 'ORD-2024-001',
            status: 'delivered',
            totalAmount: 89000,
            orderDate: '2024-01-10T09:30:00Z',
            items: [
              {
                id: '1',
                name: '프리미엄 티셔츠',
                price: 29000,
                quantity: 2,
                image: '/images/tshirt.jpg'
              },
              {
                id: '2',
                name: '데님 자켓',
                price: 31000,
                quantity: 1,
                image: '/images/jacket.jpg'
              }
            ]
          },
          {
            id: '2',
            orderNumber: 'ORD-2024-002',
            status: 'shipped',
            totalAmount: 45000,
            orderDate: '2024-01-12T14:20:00Z',
            items: [
              {
                id: '3',
                name: '캐주얼 팬츠',
                price: 45000,
                quantity: 1,
                image: '/images/pants.jpg'
              }
            ]
          }
        ]);
      } catch (error) {
        console.error('주문 내역 조회 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.role === 'customer') {
      fetchOrders();
    }
  }, [user, authLoading, router]);

  const getStatusText = (status: Order['status']) => {
    switch (status) {
      case 'pending': return '주문 대기';
      case 'confirmed': return '주문 확인';
      case 'shipped': return '배송 중';
      case 'delivered': return '배송 완료';
      case 'cancelled': return '주문 취소';
      default: return status;
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">주문 내역</h1>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-lg shadow-md border">
            <div className="p-6 border-b">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">주문번호: {order.orderNumber}</h3>
                  <p className="text-gray-600">주문일: {new Date(order.orderDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                  <p className="text-lg font-bold mt-2">
                    총 {order.totalAmount.toLocaleString()}원
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h4 className="font-medium mb-4">주문 상품</h4>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <span className="text-gray-400 text-xs">이미지</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h5 className="font-medium">{item.name}</h5>
                      <p className="text-gray-600">
                        {item.price.toLocaleString()}원 × {item.quantity}개
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {(item.price * item.quantity).toLocaleString()}원
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 mt-6">
                {order.status === 'delivered' && (
                  <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors">
                    리뷰 작성
                  </button>
                )}
                {order.status === 'pending' && (
                  <button className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors">
                    주문 취소
                  </button>
                )}
                <button className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition-colors">
                  주문 상세
                </button>
              </div>
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">주문 내역이 없습니다.</p>
            <button
              onClick={() => router.push('/live-sessions')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              라이브 쇼핑 둘러보기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}