'use client';

import React, { useState } from 'react';
import { paymentsAPI } from '@/lib/api';
import { createErrorHandler } from '@/utils/errorHandler';

interface PaymentProcessorProps {
  orderId: string;
  amount: number;
  onPaymentSuccess: (paymentResult: Record<string, unknown>) => void;
  onPaymentError: (error: unknown) => void;
  onCancel?: () => void;
}

const PaymentProcessor: React.FC<PaymentProcessorProps> = ({
  orderId,
  amount,
  onPaymentSuccess,
  onPaymentError,
  onCancel
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string>('CARD');
  const [cardInfo, setCardInfo] = useState({
    number: '',
    expiry: '',
    cvc: '',
    password: ''
  });

  const handleError = createErrorHandler((message) => {
    onPaymentError(message);
  });

  const paymentMethods = [
    { value: 'CARD', label: '💳 신용/체크카드', icon: '💳' },
    { value: 'BANK_TRANSFER', label: '🏦 계좌이체', icon: '🏦' },
    { value: 'VIRTUAL_ACCOUNT', label: '📋 가상계좌', icon: '📋' },
    { value: 'MOBILE', label: '📱 휴대폰 결제', icon: '📱' }
  ];

  const handlePayment = async () => {
    if (!selectedMethod) {
      alert('결제 수단을 선택해주세요.');
      return;
    }

    setIsProcessing(true);

    try {
      const paymentData = {
        orderId,
        amount,
        paymentMethod: selectedMethod,
        paymentDetails: selectedMethod === 'CARD' ? cardInfo : {}
      };

      const result = await paymentsAPI.processPayment(paymentData);
      
      if (result.success) {
        onPaymentSuccess(result);
      } else {
        throw new Error(result.message || '결제 처리 중 오류가 발생했습니다.');
      }
    } catch (error: unknown) {
      handleError(error, '결제에 실패했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('ko-KR') + '원';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      {/* 헤더 */}
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">💳</div>
        <h2 className="text-2xl font-bold text-gray-900">결제하기</h2>
        <p className="text-gray-600">주문 #{orderId.slice(-6)}</p>
      </div>

      {/* 결제 금액 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold">결제 금액:</span>
          <span className="text-2xl font-bold text-blue-600">
            {formatPrice(amount)}
          </span>
        </div>
      </div>

      {/* 결제 수단 선택 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          결제 수단 선택
        </label>
        <div className="grid grid-cols-2 gap-3">
          {paymentMethods.map((method) => (
            <button
              key={method.value}
              type="button"
              onClick={() => setSelectedMethod(method.value)}
              className={`p-3 border rounded-lg text-center transition-colors ${
                selectedMethod === method.value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }`}
            >
              <div className="text-2xl mb-1">{method.icon}</div>
              <div className="text-sm font-medium">{method.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 카드 정보 입력 (카드 선택 시) */}
      {selectedMethod === 'CARD' && (
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="font-medium text-gray-700 mb-3">카드 정보 입력</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">카드번호</label>
              <input
                type="text"
                placeholder="1234-5678-9012-3456"
                value={cardInfo.number}
                onChange={(e) => setCardInfo({...cardInfo, number: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">유효기간</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={cardInfo.expiry}
                  onChange={(e) => setCardInfo({...cardInfo, expiry: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">CVC</label>
                <input
                  type="text"
                  placeholder="123"
                  value={cardInfo.cvc}
                  onChange={(e) => setCardInfo({...cardInfo, cvc: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">비밀번호 앞 2자리</label>
              <input
                type="password"
                placeholder="**"
                value={cardInfo.password}
                onChange={(e) => setCardInfo({...cardInfo, password: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                maxLength={2}
              />
            </div>
          </div>
        </div>
      )}

      {/* 안내 메시지 */}
      {selectedMethod === 'BANK_TRANSFER' && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            계좌이체 선택 시 입금 확인 후 주문이 처리됩니다.
          </p>
        </div>
      )}

      {selectedMethod === 'VIRTUAL_ACCOUNT' && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            가상계좌 발급 후 입금 완료 시 주문이 확인됩니다.
          </p>
        </div>
      )}

      {selectedMethod === 'MOBILE' && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">
            휴대폰 결제는 통신사 청구서에 추가됩니다.
          </p>
        </div>
      )}

      {/* 버튼 그룹 */}
      <div className="flex space-x-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            취소
          </button>
        )}
        <button
          type="button"
          onClick={handlePayment}
          disabled={isProcessing}
          className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <>
              <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              처리 중...
            </>
          ) : (
            `${formatPrice(amount)} 결제하기`
          )}
        </button>
      </div>

      {/* 보안 안내 */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          🔒 모든 결제 정보는 안전하게 암호화되어 처리됩니다.
        </p>
      </div>
    </div>
  );
};

export default PaymentProcessor;