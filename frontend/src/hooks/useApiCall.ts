import { useState, useCallback } from 'react';
import { handleApiError, ApiError } from '@/utils/errorHandler';

interface UseApiCallOptions<T = unknown> {
  onSuccess?: (data: T) => void;
  onError?: (error: string) => void;
  successMessage?: string;
}

interface UseApiCallReturn<T> {
  data: T | null;
  loading: boolean;
  error: string;
  execute: (apiCall: () => Promise<{ data?: T } | T>) => Promise<void>;
  reset: () => void;
  setData: (data: T | null) => void;
}

/**
 * API 호출을 위한 재사용 가능한 커스텀 훅
 */
export function useApiCall<T = unknown>(options: UseApiCallOptions<T> = {}): UseApiCallReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const execute = useCallback(async (apiCall: () => Promise<{ data?: T } | T>) => {
    try {
      setLoading(true);
      setError('');
      
      const response = await apiCall();
      const responseData = (response && typeof response === 'object' && 'data' in response) 
        ? response.data 
        : response;
      
      setData(responseData as T);
      
      if (options.onSuccess) {
        options.onSuccess(responseData as T);
      }
      
      if (options.successMessage) {
        console.log('Success:', options.successMessage);
      }
    } catch (err) {
      const errorMessage = handleApiError(
        err as ApiError,
        'API 호출 중 오류가 발생했습니다',
        options.onError
      );
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [options]);

  const reset = useCallback(() => {
    setData(null);
    setError('');
    setLoading(false);
  }, []);

  /**
   * 데이터 가져오기 (GET 요청용)
   */
  const fetchData = useCallback(async (apiCall: () => Promise<{ data?: T } | T>) => {
    await execute(apiCall);
  }, [execute]);

  /**
   * 데이터 생성 (POST 요청용)
   */
  const createData = useCallback(async (apiCall: () => Promise<{ data?: T } | T>) => {
    await execute(apiCall);
  }, [execute]);

  /**
   * 데이터 업데이트 (PUT/PATCH 요청용)
   */
  const updateData = useCallback(async (apiCall: () => Promise<{ data?: T } | T>) => {
    await execute(apiCall);
  }, [execute]);

  /**
   * 데이터 삭제 (DELETE 요청용)
   */
  const deleteData = useCallback(async (apiCall: () => Promise<{ data?: T } | T>) => {
    await execute(apiCall);
  }, [execute]);

  return {
    data,
    loading,
    error,
    execute,
    reset,
    setData,
    fetchData,
    createData,
    updateData,
    deleteData,
  };
}

/**
 * 리스트 데이터를 위한 특화된 훅
 */
export function useApiList<T extends { id: string } = { id: string }>(
  fetchFunction: () => Promise<{ data?: T[] } | T[]>,
  options: UseApiCallOptions<T[]> = {}
) {
  const apiCall = useApiCall<T[]>(options);

  const fetchData = useCallback(() => {
    return apiCall.execute(fetchFunction);
  }, [apiCall, fetchFunction]);

  const addItem = useCallback((item: T) => {
    apiCall.setData(prev => prev ? [...prev, item] : [item]);
  }, [apiCall]);

  const updateItem = useCallback((id: string, updatedItem: Partial<T>) => {
    apiCall.setData(prev => 
      prev ? prev.map(item => 
        item.id === id ? { ...item, ...updatedItem } : item
      ) : null
    );
  }, [apiCall]);

  const removeItem = useCallback((id: string) => {
    apiCall.setData(prev => 
      prev ? prev.filter(item => item.id !== id) : null
    );
  }, [apiCall]);

  return {
    ...apiCall,
    fetchData,
    addItem,
    updateItem,
    removeItem,
  };
}