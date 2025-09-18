'use client';

import { useAuth } from '@/hooks/useAuth';
import Loading from '@/components/Loading';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsAPI } from '@/lib/api';
import { useState } from 'react';

export default function StorePage() {
  const { user, isLoading } = useAuth();
  const [storeData, setStoreData] = useState({
    name: '',
    description: '',
    phone: '',
    address: '',
    businessHours: ''
  });

  // 매장 정보 가져오기 (임시로 비활성화)
  // const { data: storeDataResponse, isLoading: isStoreLoading } = useQuery({
  //   queryKey: ['store', 'merchant'],
  //   queryFn: () => storesAPI.getMyStore(),
  //   enabled: true,
  //   onSuccess: (data) => {
  //     if (data.data) {
  //       setStoreData(data.data);
  //     }
  //   }
  // });

  // 매장 정보 수정 mutation (임시로 비활성화)
  const updateMutation = useMutation({
    mutationFn: (data) => {
      // storesAPI.updateMyStore(data) - API 구현 필요
      console.log('Store update:', data);
      return Promise.resolve();
    },
    onSuccess: () => {
      alert('매장 정보가 수정되었습니다.');
    },
    onError: (error) => {
      alert('매장 정보 수정에 실패했습니다.');
      console.error('Store update error:', error);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(storeData);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setStoreData(prev => ({
      ...prev,
      [name]: value
    }));
  };



  // const store = storeDataResponse?.data; // API 구현 후 활성화
  const store = null;
  const isStoreLoading = false; // API 구현 후 실제 로딩 상태로 변경

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          매장 설정
        </h1>
        <p className="text-gray-600">
          매장 정보를 관리하고 설정을 변경하세요.
        </p>
      </div>

      {isStoreLoading ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <Loading size="md" />
          <p className="text-gray-600 mt-2">매장 정보를 불러오는 중...</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">기본 정보</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    매장 이름
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={storeData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    전화번호
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={storeData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  매장 설명
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={storeData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="mt-4">
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                  주소
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={storeData.address}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="mt-4">
                <label htmlFor="businessHours" className="block text-sm font-medium text-gray-700 mb-1">
                  영업 시간
                </label>
                <input
                  type="text"
                  id="businessHours"
                  name="businessHours"
                  value={storeData.businessHours}
                  onChange={handleInputChange}
                  placeholder="예: 09:00 - 18:00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">통계 정보</h2>
              
              {store && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{store.totalProducts || 0}</div>
                    <div className="text-sm text-blue-800">전체 상품</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{store.totalOrders || 0}</div>
                    <div className="text-sm text-green-800">총 주문</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{store.totalRevenue || 0}</div>
                    <div className="text-sm text-purple-800">총 매출</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{store.rating || '0.0'}</div>
                    <div className="text-sm text-orange-800">평점</div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                onClick={() => setStoreData(store || {})}
              >
                취소
              </button>
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {updateMutation.isPending ? '저장 중...' : '저장하기'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}