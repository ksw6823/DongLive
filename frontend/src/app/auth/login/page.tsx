'use client';

import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import Loading from '../../../components/Loading';
import Link from 'next/link';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [userType, setUserType] = useState('customer');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!phone) {
      setError('휴대폰 번호를 입력해주세요.');
      return;
    }

    try {
      await login(phone, userType);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : '로그인에 실패했습니다.';
      setError(errorMessage);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            DongLive 로그인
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
          
          <div className="space-y-4">
            <Input
              label="휴대폰 번호"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="휴대폰 번호를 입력해주세요"
              required
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">사용자 유형</label>
              <select
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="customer">고객</option>
                <option value="merchant">상인</option>
              </select>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={isLoading}
          >
            {isLoading ? <Loading size="sm" /> : '로그인'}
          </Button>

          <div className="text-center">
            <Link 
              href="/auth/register" 
              className="text-blue-600 hover:text-blue-500 text-sm"
            >
              계정이 없으신가요? 회원가입하기
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}