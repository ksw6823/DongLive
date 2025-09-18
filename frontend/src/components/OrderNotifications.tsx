'use client';

import { useState, useEffect } from 'react';
import { useWebSocket } from '../contexts/WebSocketContext';

interface Notification {
  id: string;
  type: 'new_order' | 'order_status' | 'payment';
  title: string;
  message: string;
  timestamp: Date;
  orderId?: string;
  read: boolean;
}

const OrderNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { socket, isConnected } = useWebSocket();

  useEffect(() => {
    if (!socket || !isConnected) return;

    // 새 주문 알림
    socket.on('new_order', (data: { orderId: string; totalAmount: number }) => {
      addNotification({
        type: 'new_order',
        title: '새 주문 도착!',
        message: `새 주문이 도착했습니다. 주문번호: ${data.orderId.slice(-6)}`,
        orderId: data.orderId
      });
    });

    // 주문 상태 변경 알림
    socket.on('order_status_changed', (data: { orderId: string; status: string }) => {
      const statusText = getStatusText(data.status);
      addNotification({
        type: 'order_status',
        title: '주문 상태 변경',
        message: `주문 ${data.orderId.slice(-6)}의 상태가 ${statusText}(으)로 변경되었습니다.`,
        orderId: data.orderId
      });
    });

    // 결제 처리 알림
    socket.on('payment_processed', (data: { orderId: string; success: boolean }) => {
      if (data.success) {
        addNotification({
          type: 'payment',
          title: '결제 완료',
          message: `주문 ${data.orderId.slice(-6)}의 결제가 완료되었습니다.`,
          orderId: data.orderId
        });
      }
    });

    return () => {
      socket.off('new_order');
      socket.off('order_status_changed');
      socket.off('payment_processed');
    };
  }, [socket, isConnected]);

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    };

    setNotifications(prev => [newNotification, ...prev].slice(0, 20)); // 최대 20개 유지
    setUnreadCount(prev => prev + 1);

    // 데스크톱 알림 (브라우저 지원 시)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico'
      });
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'pending': return '결제 대기';
      case 'confirmed': return '확인됨';
      case 'completed': return '완료';
      case 'cancelled': return '취소됨';
      case 'failed': return '실패';
      default: return status;
    }
  };

  const markAsRead = (id?: string) => {
    if (id) {
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === id ? { ...notif, read: true } : notif
        )
      );
    } else {
      // 모두 읽음 처리
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, read: true }))
      );
    }
    setUnreadCount(0);
  };

  const clearAll = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return '방금';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;
    return date.toLocaleDateString('ko-KR');
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_order': return '🛒';
      case 'order_status': return '📊';
      case 'payment': return '💳';
      default: return '🔔';
    }
  };

  return (
    <div className="relative">
      {/* 알림 버튼 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
        aria-label="알림"
      >
        <div className="text-2xl">🔔</div>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* 알림 드롭다운 */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-96 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          {/* 헤더 */}
          <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">알림</h3>
            <div className="flex space-x-2">
              {unreadCount > 0 && (
                <button
                  onClick={() => markAsRead()}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  모두 읽음
                </button>
              )}
              <button
                onClick={clearAll}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                모두 지우기
              </button>
            </div>
          </div>

          {/* 알림 목록 */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <div className="text-4xl mb-2">📭</div>
                <p>알림이 없습니다</p>
                <button
                  onClick={requestNotificationPermission}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                >
                  데스크톱 알림 설정
                </button>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">
                      {getNotificationIcon(notification.type)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 text-sm">
                        {notification.title}
                      </h4>
                      <p className="text-gray-600 text-sm mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        {formatTime(notification.timestamp)}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* 푸터 */}
          <div className="p-3 bg-gray-50 border-t border-gray-200">
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>
                {notifications.length}개의 알림
                {unreadCount > 0 && ` (${unreadCount}개 읽지 않음)`}
              </span>
              <span className="flex items-center">
                {isConnected ? '🟢 연결됨' : '🔴 연결 끊김'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderNotifications;