'use client';

import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import Loading from '../../../components/Loading';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    phone: '',
    userType: 'customer' as 'customer' | 'merchant',
    businessNumber: '',
    storeName: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { register, isLoading } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const { phone, userType, businessNumber, storeName, address } = formData;

    if (!phone) {
      setError('휴대폰 번호를 입력해주세요.');
      return;
    }

    // 상인인 경우 추가 필드 검증
    if (userType === 'merchant') {
      if (!businessNumber || !storeName || !address) {
        setError('사업자 번호, 상점명, 주소는 필수 입력 항목입니다.');
        return;
      }
    }

    try {
      await register({
        phone,
        userType,
        businessNumber: userType === 'merchant' ? businessNumber : undefined,
        storeName: userType === 'merchant' ? storeName : undefined,
        address: userType === 'merchant' ? address : undefined
      });
      setSuccess(true);
      // 2초 후 로그인 페이지로 리다이렉트
      setTimeout(() => {
        window.location.href = '/auth/login';
      }, 2000);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : '회원가입에 실패했습니다.';
      setError(errorMessage);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            DongLive 회원가입
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            실시간 라이브 커머스 플랫폼
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md text-sm">
              회원가입이 완료되었습니다! 잠시 후 로그인 페이지로 이동합니다.
            </div>
          )}
          
          <div className="space-y-4">
            <Input
              label="휴대폰 번호"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="휴대폰 번호를 입력해주세요"
              required
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                사용자 유형
              </label>
              <select
                name="userType"
                value={formData.userType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="customer">고객</option>
                <option value="merchant">상인</option>
              </select>
            </div>

            {formData.userType === 'merchant' && (
              <>
                <Input
                  label="사업자 번호"
                  name="businessNumber"
                  value={formData.businessNumber}
                  onChange={handleChange}
                  placeholder="사업자 번호를 입력해주세요"
                  required={formData.userType === 'merchant'}
                />
                
                <Input
                  label="상점명"
                  name="storeName"
                  value={formData.storeName}
                  onChange={handleChange}
                  placeholder="상점명을 입력해주세요"
                  required={formData.userType === 'merchant'}
                />
                
                <Input
                  label="주소"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="주소를 입력해주세요"
                  required={formData.userType === 'merchant'}
                />
              </>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={isLoading}
          >
            {isLoading ? <Loading size="sm" /> : '회원가입'}
          </Button>

          <div className="text-center">
            <Link 
              href="/auth/login" 
              className="text-blue-600 hover:text-blue-500 text-sm"
            >
              이미 계정이 있으신가요? 로그인하기
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}