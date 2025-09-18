'use client';

import { useAuth } from '@/hooks/useAuth';
import Loading from '@/components/Loading';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { liveSessionsAPI, productsAPI } from '@/lib/api';

interface LiveSession {
  id: string;
  title: string;
  status: string;
  createdAt: string;
}

export default function MerchantDashboard() {
  const { user, isLoading } = useAuth();

  // 상인용 라이브 세션 데이터 가져오기
  const { data: liveSessionsData, isLoading: isSessionsLoading, error: sessionsError } = useQuery({
    queryKey: ['liveSessions', 'merchant'],
    queryFn: () => liveSessionsAPI.getAll(),
    enabled: true,
    retry: 2,
    retryDelay: 1000
  });

  // 상품 통계 데이터 가져오기
  const { data: productStatsData, isLoading: isProductStatsLoading, error: statsError } = useQuery({
    queryKey: ['productStats', 'merchant'],
    queryFn: () => productsAPI.getMyStoreStats(),
    enabled: true,
    retry: 2,
    retryDelay: 1000
  });

  // 상품 통계 데이터 (요약용)
  const productStats = productStatsData?.data || {
    totalProducts: 0,
    activeProducts: 0,
    outOfStockProducts: 0,
    lowStockProducts: 0
  };

  // 주문 통계 데이터 (임시 데이터)
  const orderStats = {
    total: 0,
    pending: 0,
    completed: 0,
    cancelled: 0
  };



  // API 데이터가 로딩 중이면 로딩 표시
  if (isSessionsLoading || isProductStatsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  // 실제 API 데이터 사용 (에러 시 빈 배열 사용)
  const sessions = Array.isArray(liveSessionsData?.data) ? liveSessionsData.data : [];
  const liveSessionsCount = sessions.length || 0;
  const activeSessions = sessions.filter((session: LiveSession) => session.status === 'active') || [];
  const recentSessions = sessions.slice(0, 2) || [];

  return (
    <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            상인 대시보드
          </h1>
          <p className="text-gray-600">
            안녕하세요, {user.phone}님! 실시간 라이브 커머스 플랫폼을 관리하세요.
          </p>
        </div>

        {/* API 에러 알림 */}
        {(sessionsError || statsError) && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  일부 데이터를 불러오는데 문제가 발생했습니다
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>
                    {sessionsError && "라이브 세션 데이터를 불러올 수 없습니다. "}
                    {statsError && "상품 통계 데이터를 불러올 수 없습니다. "}
                    페이지를 새로고침하거나 잠시 후 다시 시도해주세요.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">라이브 세션</h3>
            <div className="text-3xl font-bold text-blue-600 mb-2">{liveSessionsCount}</div>
            <p className="text-gray-600 text-sm">전체 라이브 세션</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">진행 중 세션</h3>
            <div className="text-3xl font-bold text-green-600 mb-2">{activeSessions.length}</div>
            <p className="text-gray-600 text-sm">현재 진행 중인 세션</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">총 매출</h3>
            <div className="text-3xl font-bold text-purple-600 mb-2">₩1,250,000</div>
            <p className="text-gray-600 text-sm">누적 매출액</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">총 주문</h3>
            <div className="text-3xl font-bold text-orange-600 mb-2">{orderStats.total}</div>
            <p className="text-gray-600 text-sm">누적 주문 수</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">상품</h3>
            <div className="text-3xl font-bold text-indigo-600 mb-2">{productStats.totalProducts}</div>
            <p className="text-gray-600 text-sm">전체 상품 수</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">최근 라이브 세션</h3>
            <div className="space-y-3">
              {recentSessions.length > 0 ? (
                recentSessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium">{session.title}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(session.createdAt).toLocaleString('ko-KR')}
                      </p>
                    </div>
                    <span className={`${
                      session.status === 'active' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    } text-xs px-2 py-1 rounded`}>
                      {session.status === 'active' ? '진행 중' : '완료'}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">라이브 세션이 없습니다</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">관리 메뉴</h3>
            <div className="space-y-3">
              <Link 
                href="/merchant/live-sessions" 
                className="block p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                라이브 세션 관리
              </Link>
              <Link 
                href="/merchant/products" 
                className="block p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
              >
                상품 관리
              </Link>
              <Link 
                href="/merchant/orders" 
                className="block p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
              >
                주문 관리
              </Link>
              <Link 
                href="/merchant/analytics" 
                className="block p-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors"
              >
                분석 리포트
              </Link>
            </div>
          </div>
        </div>

        {/* 상인용 실시간 통계 */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">실시간 통계</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">42</div>
              <div className="text-sm text-gray-600">현재 시청자</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">15</div>
              <div className="text-sm text-gray-600">진행 중 주문</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">₩350,000</div>
              <div className="text-sm text-gray-600">오늘 매출</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">92%</div>
              <div className="text-sm text-gray-600">전환율</div>
            </div>
          </div>
        </div>

        {/* 빠른 액션 */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">빠른 액션</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/merchant/products" className="p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-center">
              <div className="text-lg font-semibold mb-2">상품 관리</div>
              <div className="text-sm">상품 추가/수정</div>
            </Link>
            <Link href="/merchant/orders" className="p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-center">
              <div className="text-lg font-semibold mb-2">주문 관리</div>
              <div className="text-sm">주문 처리</div>
            </Link>
            <Link href="/merchant/live-sessions" className="p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-center">
              <div className="text-lg font-semibold mb-2">라이브 세션</div>
              <div className="text-sm">라이브 시작</div>
            </Link>
            <Link href="/merchant/analytics" className="p-4 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors text-center">
              <div className="text-lg font-semibold mb-2">분석</div>
              <div className="text-sm">매출 분석</div>
            </Link>
          </div>
        </div>

        {/* 상인용 알림 섹션 */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
          <h4 className="font-semibold text-yellow-800 mb-2">관리자 알림</h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• 재고 부족 상품: 3개</li>
            <li>• 처리 대기 주문: 5건</li>
            <li>• 다음 라이브 예정: 2시간 후</li>
          </ul>
        </div>
    </div>
  );
}