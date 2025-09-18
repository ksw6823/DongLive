/**
 * 에러 처리 유틸리티 함수들
 */

export interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

/**
 * API 에러에서 사용자 친화적인 메시지를 추출합니다.
 */
export const getErrorMessage = (error: ApiError, defaultMessage: string): string => {
  return error.response?.data?.message || error.message || defaultMessage;
};

/**
 * 공통 에러 처리 함수
 */
export const handleApiError = (
  error: ApiError,
  defaultMessage: string,
  onError?: (message: string) => void
): void => {
  const message = getErrorMessage(error, defaultMessage);
  
  if (onError) {
    onError(message);
  } else {
    console.error('API Error:', message);
  }
};

/**
 * 에러 상태를 관리하는 훅에서 사용할 수 있는 헬퍼
 */
export const createErrorHandler = (setError: (error: string) => void) => {
  return (error: ApiError, defaultMessage: string) => {
    const message = getErrorMessage(error, defaultMessage);
    setError(message);
  };
};

/**
 * 성공 메시지 표시 함수
 */
export const showSuccessMessage = (message: string, onSuccess?: (message: string) => void): void => {
  if (onSuccess) {
    onSuccess(message);
  } else {
    console.log('Success:', message);
  }
};