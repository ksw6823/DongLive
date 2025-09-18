'use client';

import { useAuth } from '../../../hooks/useAuth';
import Loading from '../../../components/Loading';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { liveSessionsAPI } from '../../../lib/api';

interface LiveSession {
  id: string;
  title: string;
  status: string;
  createdAt: string;
}

export default function CustomerDashboard() {
  const { user, isLoading } = useAuth();

  // 고객용 라이브 세션 데이터 가져오기
  const { data: liveSessionsData, isLoading: isSessionsLoading } = useQuery({
    queryKey: ['liveSessions', 'customer'],
    queryFn: () => liveSessionsAPI.getAll(),
    enabled: !!user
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

  // API 데이터가 로딩 중이면 로딩 표시
  if (isSessionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  // 실제 API 데이터 사용
  const sessions = Array.isArray(liveSessionsData?.data) ? liveSessionsData.data : [];
  const activeSessions = sessions.filter((session: LiveSession) => session.status === 'active') || [];

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            고객 대시보드
          </h1>
          <p className="text-gray-600">
            안녕하세요, {user.phone}님! 실시간 라이브 쇼핑을 즐겨보세요.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">진행 중인 라이브</h3>
            <div className="text-3xl font-bold text-blue-600 mb-2">{activeSessions.length}</div>
            <p className="text-gray-600 text-sm">현재 진행 중인 세션</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">참여한 라이브</h3>
            <div className="text-3xl font-bold text-green-600 mb-2">5</div>
            <p className="text-gray-600 text-sm">지금까지 참여한 세션</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">총 주문</h3>
            <div className="text-3xl font-bold text-purple-600 mb-2">12</div>
            <p className="text-gray-600 text-sm">누적 주문 수</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">진행 중인 라이브 세션</h3>
            <div className="space-y-3">
              {activeSessions.length > 0 ? (
                activeSessions.map((session) => (
                  <Link 
                    key={session.id} 
                    href={`/live-sessions/${session.id}`}
                    className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{session.title}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(session.createdAt).toLocaleString('ko-KR')}
                        </p>
                      </div>
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                        진행 중
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">현재 진행 중인 라이브가 없습니다</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">빠른 메뉴</h3>
            <div className="space-y-3">
              <Link 
                href="/live-sessions" 
                className="block p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                모든 라이브 보기
              </Link>
              <Link 
                href="/orders" 
                className="block p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
              >
                주문 내역
              </Link>
              <Link 
                href="/profile" 
                className="block p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
              >
                프로필 설정
              </Link>
            </div>
          </div>
        </div>

        {/* 고객용 추천 섹션 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">추천 라이브</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-2">인기 패션 라이브</h4>
              <p className="text-sm text-yellow-600">지금 가장 핫한 패션 아이템</p>
            </div>
            <div className="p-4 bg-pink-50 rounded-lg">
              <h4 className="font-medium text-pink-800 mb-2">뷰티 특가 라이브</h4>
              <p className="text-sm text-pink-600">50% 특별 할인 진행 중</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}