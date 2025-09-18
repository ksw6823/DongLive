'use client';

import { useState } from 'react';
import { ordersAPI } from '../lib/api';

interface OrderFormProps {
  sessionId: string;
  storeId: string;
  products: Array<{
    id: string;
    name: string;
    price: number;
    stock: number;
  }>;
  onOrderCreated: () => void;
}

interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export default function OrderForm({ sessionId, storeId, products, onOrderCreated }: OrderFormProps) {
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);
  const [shippingAddress, setShippingAddress] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleQuantityChange = (productId: string, quantity: number) => {
    if (quantity === 0) {
      setSelectedItems(prev => prev.filter(item => item.productId !== productId));
    } else {
      const product = products.find(p => p.id === productId);
      if (product) {
        setSelectedItems(prev => {
          const existingItem = prev.find(item => item.productId === productId);
          if (existingItem) {
            return prev.map(item =>
              item.productId === productId
                ? { ...item, quantity, price: product.price }
                : item
            );
          } else {
            return [...prev, { productId, quantity, price: product.price }];
          }
        });
      }
    }
  };

  const calculateTotal = () => {
    return selectedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedItems.length === 0) {
      alert('주문할 상품을 선택해주세요.');
      return;
    }

    if (!shippingAddress || !recipientName || !recipientPhone) {
      alert('배송 정보를 모두 입력해주세요.');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const orderData = {
        storeId,
        liveSessionId: sessionId,
        items: selectedItems,
        totalAmount: calculateTotal(),
        shippingAddress,
        recipientName,
        recipientPhone,
        paymentMethod: 'CARD' as const,
      };

      await ordersAPI.create(orderData);
      alert('주문이 성공적으로 생성되었습니다!');
      
      // 폼 초기화
      setSelectedItems([]);
      setShippingAddress('');
      setRecipientName('');
      setRecipientPhone('');
      
      onOrderCreated();
    } catch (error) {
      console.error('주문 생성 실패:', error);
      alert('주문 생성에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">주문하기</h2>
      
      {/* 상품 선택 */}
      <div className="mb-6">
        <h3 className="text-lg font-medium mb-3">상품 선택</h3>
        <div className="space-y-3">
          {products.map(product => (
            <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <h4 className="font-medium">{product.name}</h4>
                <p className="text-gray-600">{product.price.toLocaleString()}원</p>
                <p className="text-sm text-gray-500">재고: {product.stock}개</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(product.id, 
                    Math.max(0, (selectedItems.find(item => item.productId === product.id)?.quantity || 0) - 1)
                  )}
                  className="px-2 py-1 border rounded"
                  disabled={!selectedItems.find(item => item.productId === product.id)}
                >
                  -
                </button>
                <span className="w-8 text-center">
                  {selectedItems.find(item => item.productId === product.id)?.quantity || 0}
                </span>
                <button
                  type="button"
                  onClick={() => handleQuantityChange(product.id, 
                    (selectedItems.find(item => item.productId === product.id)?.quantity || 0) + 1
                  )}
                  className="px-2 py-1 border rounded"
                  disabled={product.stock <= (selectedItems.find(item => item.productId === product.id)?.quantity || 0)}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 주문 정보 */}
      <div className="mb-6">
        <h3 className="text-lg font-medium mb-3">주문 정보</h3>
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="font-medium">총 주문 금액:</span>
            <span className="text-xl font-bold text-blue-600">
              {calculateTotal().toLocaleString()}원
            </span>
          </div>
        </div>
      </div>

      {/* 배송 정보 */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">받는 사람 이름</label>
          <input
            type="text"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">전화번호</label>
          <input
            type="tel"
            value={recipientPhone}
            onChange={(e) => setRecipientPhone(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">배송 주소</label>
          <input
            type="text"
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || selectedItems.length === 0}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isSubmitting ? '주문 처리 중...' : '주문하기'}
        </button>
      </form>
    </div>
  );
}