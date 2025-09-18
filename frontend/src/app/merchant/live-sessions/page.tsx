'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { liveSessionsAPI } from '@/lib/api';

interface LiveSession {
  id: string;
  title: string;
  status: 'live' | 'scheduled' | 'ended';
  viewerCount: number;
  startTime: string;
  endTime?: string;
  products: Array<{
    id: string;
    name: string;
    price: number;
  }>;
}

export default function MerchantLiveSessionsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: API 호출로 상인의 라이브 세션 목록 가져오기
    const fetchSessions = async () => {
      try {
        // 임시 데이터
        setSessions([
          {
            id: '1',
            title: '신상품 런칭 라이브',
            status: 'live',
            viewerCount: 45,
            startTime: '2024-01-15T10:00:00Z',
            products: [
              { id: '1', name: '프리미엄 티셔츠', price: 29000 },
              { id: '2', name: '데님 자켓', price: 89000 }
            ]
          },
          {
            id: '2',
            title: '겨울 컬렉션 소개',
            status: 'scheduled',
            viewerCount: 0,
            startTime: '2024-01-16T15:00:00Z',
            products: []
          }
        ]);
      } catch (error) {
        console.error('라이브 세션 목록 조회 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const handleCreateSession = () => {
    router.push('/merchant/live-sessions/create');
  };

  const handleEditSession = (sessionId: string) => {
    router.push(`/merchant/live-sessions/${sessionId}/edit`);
  };

  const handleStartSession = (sessionId: string) => {
    router.push(`/merchant/live-sessions/${sessionId}/broadcast`);
  };

  if (loading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">라이브 세션 관리</h1>
        <button
          onClick={handleCreateSession}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          새 라이브 세션 생성
        </button>
      </div>

      <div className="grid gap-6">
        {sessions.map((session) => (
          <div key={session.id} className="bg-white rounded-lg shadow-md p-6 border">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold mb-2">{session.title}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    session.status === 'live' ? 'bg-red-100 text-red-800' :
                    session.status === 'scheduled' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {session.status === 'live' ? '라이브 중' :
                     session.status === 'scheduled' ? '예정됨' : '종료됨'}
                  </span>
                  <span>시청자: {session.viewerCount}명</span>
                  <span>시작: {new Date(session.startTime).toLocaleString()}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {session.status === 'scheduled' && (
                  <button
                    onClick={() => handleStartSession(session.id)}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
                  >
                    시작하기
                  </button>
                )}
                {session.status === 'live' && (
                  <button
                    onClick={() => handleStartSession(session.id)}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                  >
                    방송 관리
                  </button>
                )}
                <button
                  onClick={() => handleEditSession(session.id)}
                  className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition-colors"
                >
                  편집
                </button>
              </div>
            </div>

            {session.products.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">판매 상품:</h4>
                <div className="flex flex-wrap gap-2">
                  {session.products.map((product) => (
                    <span
                      key={product.id}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                    >
                      {product.name} - {product.price.toLocaleString()}원
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {sessions.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">아직 생성된 라이브 세션이 없습니다.</p>
            <button
              onClick={handleCreateSession}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              첫 번째 라이브 세션 생성하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}