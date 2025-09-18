'use client';

import { useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import Loading from '../../../components/Loading';
import { useRouter } from 'next/navigation';

export default function LogoutPage() {
  const { logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      await logout();
      router.push('/');
    };

    performLogout();
  }, [logout, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loading size="lg" />
        <p className="mt-4 text-gray-600">로그아웃 중입니다...</p>
      </div>
    </div>
  );
}