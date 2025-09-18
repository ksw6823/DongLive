'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { usersAPI } from '@/lib/api';
import { useApiCall } from '@/hooks/useApiCall';
import { createErrorHandler } from '@/utils/errorHandler';

interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: {
    street: string;
    city: string;
    zipCode: string;
  };
  preferences: {
    notifications: boolean;
    marketing: boolean;
  };
}

export default function CustomerProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});

  const {
    data: profile,
    loading: isLoading,
    execute: fetchProfile,
    setData: setProfile,
  } = useApiCall<UserProfile>({
    onError: (message) => console.error('Profile error:', message),
  });

  const handleError = createErrorHandler((message) => {
    alert(message);
  });

  const loadProfile = async () => {
    const response = await usersAPI.getProfile();
    const profileData: UserProfile = {
      id: response.data.id,
      email: response.data.email || '',
      name: response.data.name || '',
      phone: response.data.phone || '',
      address: response.data.address ? {
        street: response.data.address,
        city: '',
        zipCode: ''
      } : {
        street: '',
        city: '',
        zipCode: ''
      },
      preferences: response.data.preferences || {
        notifications: true,
        marketing: false
      }
    };
    setFormData(profileData);
    return profileData;
  };

  useEffect(() => {
    if (!loading && (!user || user.role !== 'customer')) {
      router.push('/auth/login');
      return;
    }

    if (user?.role === 'customer') {
      fetchProfile(loadProfile).catch(() => {
        // 프로필이 없는 경우 기본값 설정
        const defaultProfile: UserProfile = {
          id: user?.id || '',
          email: '',
          name: '',
          phone: user?.phone || '',
          address: {
            street: '',
            city: '',
            zipCode: ''
          },
          preferences: {
            notifications: true,
            marketing: false
          }
        };
        setProfile(defaultProfile);
        setFormData(defaultProfile);
      });
    }
  }, [user, loading, router, fetchProfile, setProfile]);

  const handleSave = async () => {
    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
        address: formData.address?.street,
        preferences: formData.preferences
      };
      
      await usersAPI.updateProfile(updateData);
      setProfile(formData as UserProfile);
      setIsEditing(false);
    } catch (error: any) {
      handleError(error, '프로필 업데이트에 실패했습니다. 다시 시도해주세요.');
    }
  };

  const handleCancel = () => {
    setFormData(profile || {});
    setIsEditing(false);
  };

  if (loading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">로딩 중...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-red-600">프로필을 불러올 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">프로필 관리</h1>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            편집
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
            >
              저장
            </button>
            <button
              onClick={handleCancel}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition-colors"
            >
              취소
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* 기본 정보 */}
        <div>
          <h2 className="text-xl font-semibold mb-4">기본 정보</h2>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
              <input
                type="email"
                value={formData.email || ''}
                disabled={!isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">이름</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={!isEditing}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                  isEditing ? 'bg-white' : 'bg-gray-50'
                }`}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">전화번호</label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={!isEditing}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                  isEditing ? 'bg-white' : 'bg-gray-50'
                }`}
              />
            </div>
          </div>
        </div>

        {/* 주소 정보 */}
        <div>
          <h2 className="text-xl font-semibold mb-4">주소 정보</h2>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">주소</label>
              <input
                type="text"
                value={formData.address?.street || ''}
                onChange={(e) => setFormData({
                  ...formData,
                  address: { ...formData.address!, street: e.target.value }
                })}
                disabled={!isEditing}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                  isEditing ? 'bg-white' : 'bg-gray-50'
                }`}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">도시</label>
                <input
                  type="text"
                  value={formData.address?.city || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    address: { ...formData.address!, city: e.target.value }
                  })}
                  disabled={!isEditing}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                    isEditing ? 'bg-white' : 'bg-gray-50'
                  }`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">우편번호</label>
                <input
                  type="text"
                  value={formData.address?.zipCode || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    address: { ...formData.address!, zipCode: e.target.value }
                  })}
                  disabled={!isEditing}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                    isEditing ? 'bg-white' : 'bg-gray-50'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 알림 설정 */}
        <div>
          <h2 className="text-xl font-semibold mb-4">알림 설정</h2>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="notifications"
                checked={formData.preferences?.notifications || false}
                onChange={(e) => setFormData({
                  ...formData,
                  preferences: {
                    ...formData.preferences!,
                    notifications: e.target.checked
                  }
                })}
                disabled={!isEditing}
                className="mr-3"
              />
              <label htmlFor="notifications" className="text-sm font-medium text-gray-700">
                주문 및 배송 알림 받기
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="marketing"
                checked={formData.preferences?.marketing || false}
                onChange={(e) => setFormData({
                  ...formData,
                  preferences: {
                    ...formData.preferences!,
                    marketing: e.target.checked
                  }
                })}
                disabled={!isEditing}
                className="mr-3"
              />
              <label htmlFor="marketing" className="text-sm font-medium text-gray-700">
                마케팅 및 이벤트 알림 받기
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}