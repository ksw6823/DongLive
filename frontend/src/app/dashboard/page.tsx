'use client';

import { useAuth } from '../../hooks/useAuth';
import Loading from '../../components/Loading';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      console.log('Dashboard redirect - User:', user);
      console.log('Dashboard redirect - UserType:', user.userType);
      
      // 사용자 타입에 따라 적절한 대시보드로 리다이렉트
      if (user.userType === 'merchant' || user.role === 'merchant') {
        console.log('Redirecting to merchant dashboard');
        router.push('/merchant/dashboard');
      } else {
        console.log('Redirecting to customer dashboard');
        router.push('/customer/dashboard');
      }
    }
  }, [user, isLoading, router]);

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
          <button 
            onClick={() => router.push('/auth/login')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            로그인하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loading size="lg" />
    </div>
  );
}