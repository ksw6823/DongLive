'use client';

import { useAuth } from '@/hooks/useAuth';
import Loading from '@/components/Loading';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { analyticsAPI } from '@/lib/api';

export default function AnalyticsPage() {
  const { user, isLoading } = useAuth();

  // 매장 통계 데이터 가져오기
  const { data: storeStatsData, isLoading: isStatsLoading } = useQuery({
    queryKey: ['storeStats', 'merchant'],
    queryFn: () => storesAPI.getMyStoreStats(),
    enabled: true
  });

  // 주문 통계 데이터 가져오기
  const { data: orderStatsData, isLoading: isOrderStatsLoading } = useQuery({
    queryKey: ['orderStats', 'merchant'],
    queryFn: () => ordersAPI.getOrderStats(),
    enabled: true
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">로그인이 필요합니다</h2>
          <Link 
            href="/auth/login" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            로그인하기
          </Link>
        </div>
      </div>
    );
  }

  if (user.userType !== 'merchant') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">접근 권한이 없습니다</h2>
          <p className="text-gray-600 mb-4">상인 계정으로 로그인해주세요.</p>
          <Link 
            href="/merchant/dashboard" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            대시보드로 이동
          </Link>
        </div>
      </div>
    );
  }

  const storeStats = storeStatsData?.data || {};
  const orderStats = orderStatsData?.data || {};

  // 더미 데이터 (실제 API 데이터가 없을 경우)
  const analyticsData = {
    revenue: {
      total: storeStats.totalRevenue || 1250000,
      monthly: 350000,
      weekly: 85000,
      daily: 12000
    },
    orders: {
      total: storeStats.totalOrders || 156,
      completed: orderStats.completed || 132,
      pending: orderStats.pending || 8,
      cancelled: orderStats.cancelled || 4
    },
    products: {
      total: storeStats.totalProducts || 42,
      active: storeStats.activeProducts || 35,
      outOfStock: storeStats.outOfStockProducts || 3,
      lowStock: storeStats.lowStockProducts || 4
    },
    customers: {
      total: 89,
      newThisMonth: 12,
      returning: 45
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          통계 분석
        </h1>
        <p className="text-gray-600">
          매장의 성과와 통계를 확인하세요.
        </p>
      </div>

      {/* 주요 지표 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">총 매출</h3>
          <div className="text-3xl font-bold text-purple-600 mb-2">
            ₩{analyticsData.revenue.total.toLocaleString()}
          </div>
          <p className="text-gray-600 text-sm">누적 매출액</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">총 주문</h3>
          <div className="text-3xl font-bold text-orange-600 mb-2">
            {analyticsData.orders.total}
          </div>
          <p className="text-gray-600 text-sm">누적 주문 수</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">전체 상품</h3>
          <div className="text-3xl font-bold text-blue-600 mb-2">
            {analyticsData.products.total}
          </div>
          <p className="text-gray-600 text-sm">등록된 상품 수</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">고객 수</h3>
          <div className="text-3xl font-bold text-green-600 mb-2">
            {analyticsData.customers.total}
          </div>
          <p className="text-gray-600 text-sm">누적 고객 수</p>
        </div>
      </div>

      {/* 상세 통계 섹션 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* 매출 통계 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">매출 통계</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">월간 매출</span>
              <span className="font-semibold text-purple-600">
                ₩{analyticsData.revenue.monthly.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">주간 매출</span>
              <span className="font-semibold text-purple-600">
                ₩{analyticsData.revenue.weekly.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">일일 매출</span>
              <span className="font-semibold text-purple-600">
                ₩{analyticsData.revenue.daily.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* 주문 통계 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">주문 현황</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">완료된 주문</span>
              <span className="font-semibold text-green-600">
                {analyticsData.orders.completed}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">대기 중 주문</span>
              <span className="font-semibold text-yellow-600">
                {analyticsData.orders.pending}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">취소된 주문</span>
              <span className="font-semibold text-red-600">
                {analyticsData.orders.cancelled}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 상품 통계 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">상품 현황</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">활성 상품</span>
              <span className="font-semibold text-green-600">
                {analyticsData.products.active}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">품절 상품</span>
              <span className="font-semibold text-red-600">
                {analyticsData.products.outOfStock}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">재고 부족</span>
              <span className="font-semibold text-yellow-600">
                {analyticsData.products.lowStock}
              </span>
            </div>
          </div>
        </div>

        {/* 고객 통계 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">고객 현황</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">신규 고객 (이번 달)</span>
              <span className="font-semibold text-blue-600">
                {analyticsData.customers.newThisMonth}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">재방문 고객</span>
              <span className="font-semibold text-green-600">
                {analyticsData.customers.returning}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">평균 주문 금액</span>
              <span className="font-semibold text-purple-600">
                ₩{Math.round(analyticsData.revenue.total / analyticsData.orders.total).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 추가 분석 도구 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">분석 도구</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
            <div className="text-lg font-semibold mb-2">매출 리포트</div>
            <div className="text-sm">상세 매출 분석 보기</div>
          </button>
          <button className="p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
            <div className="text-lg font-semibold mb-2">고객 분석</div>
            <div className="text-sm">고객 행동 패턴 분석</div>
          </button>
          <button className="p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
            <div className="text-lg font-semibold mb-2">상품 분석</div>
            <div className="text-sm">인기 상품 및 판매 추이</div>
          </button>
        </div>
      </div>
    </div>
  );
}