'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = true }) => {
  const pathname = usePathname();
  const { user } = useAuth();

  // 사용자 유형에 따른 네비게이션 항목
  const navigationItems = user?.userType === 'merchant' 
    ? [
        // 상인 전용 메뉴
        { name: '대시보드', href: '/merchant/dashboard', icon: '📊' },
        { name: '라이브 세션', href: '/merchant/live-sessions', icon: '🎥' },
        { name: '상품 관리', href: '/merchant/products', icon: '📦' },
        { name: '주문 관리', href: '/merchant/orders', icon: '📋' },
        { name: '매장 설정', href: '/merchant/store', icon: '🏪' },
        { name: '통계 분석', href: '/merchant/analytics', icon: '📈' },
      ]
    : [
        // 고객 전용 메뉴
        { name: '대시보드', href: '/customer/dashboard', icon: '📊' },
        { name: '라이브 세션', href: '/live-sessions', icon: '🎥' },
        { name: '내 주문', href: '/customer/orders', icon: '📋' },
        { name: '프로필', href: '/customer/profile', icon: '👤' },
      ];

  return (
    <div className={`bg-white shadow-lg ${isOpen ? 'w-64' : 'w-0'} transition-all duration-300 h-screen fixed left-0 top-0 z-40`}>
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">DongLive</h1>
        <p className="text-sm text-gray-600 mt-1">실시간 커머스 플랫폼</p>
      </div>

      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {user?.phone?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{user?.phone}</p>
            <p className="text-xs text-gray-600">{user?.userType === 'merchant' ? '상인' : '고객'}</p>
          </div>
        </div>
      </div>

      <nav className="p-4 space-y-2">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-100 text-blue-700 border-r-4 border-blue-600'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <Link
          href="/auth/logout"
          className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <span className="text-lg">🚪</span>
          <span className="text-sm font-medium">로그아웃</span>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;