import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';

/**
 * 공통 에러 처리 유틸리티
 */
export class ErrorHandler {
  /**
   * 데이터베이스 에러를 적절한 HTTP 예외로 변환
   */
  static handleDatabaseError(error: any, context?: string): never {
    const contextMessage = context ? `${context}: ` : '';

    // Prisma 에러 처리
    if (error.code) {
      switch (error.code) {
        case 'P2002':
          throw new ConflictException(
            `${contextMessage}이미 존재하는 데이터입니다.`
          );
        case 'P2025':
          throw new NotFoundException(
            `${contextMessage}요청한 데이터를 찾을 수 없습니다.`
          );
        case 'P2003':
          throw new BadRequestException(
            `${contextMessage}참조 무결성 제약 조건 위반입니다.`
          );
        default:
          throw new InternalServerErrorException(
            `${contextMessage}데이터베이스 오류가 발생했습니다.`
          );
      }
    }

    // 일반 에러 처리
    if (error.message) {
      throw new BadRequestException(`${contextMessage}${error.message}`);
    }

    throw new InternalServerErrorException(
      `${contextMessage}알 수 없는 오류가 발생했습니다.`
    );
  }

  /**
   * 권한 검증 에러
   */
  static throwUnauthorized(message = '인증이 필요합니다.'): never {
    throw new UnauthorizedException(message);
  }

  /**
   * 접근 권한 에러
   */
  static throwForbidden(message = '접근 권한이 없습니다.'): never {
    throw new ForbiddenException(message);
  }

  /**
   * 리소스 없음 에러
   */
  static throwNotFound(resource = '리소스', id?: string): never {
    const message = id 
      ? `${resource}(ID: ${id})를 찾을 수 없습니다.`
      : `${resource}를 찾을 수 없습니다.`;
    throw new NotFoundException(message);
  }

  /**
   * 잘못된 요청 에러
   */
  static throwBadRequest(message: string): never {
    throw new BadRequestException(message);
  }

  /**
   * 중복 데이터 에러
   */
  static throwConflict(message: string): never {
    throw new ConflictException(message);
  }

  /**
   * 비즈니스 로직 검증
   */
  static validateBusinessRule(
    condition: boolean,
    message: string,
    ExceptionType = BadRequestException
  ): void {
    if (!condition) {
      throw new ExceptionType(message);
    }
  }

  /**
   * 소유권 검증
   */
  static validateOwnership(
    resourceOwnerId: string,
    currentUserId: string,
    resourceName = '리소스'
  ): void {
    if (resourceOwnerId !== currentUserId) {
      throw new ForbiddenException(
        `이 ${resourceName}에 대한 접근 권한이 없습니다.`
      );
    }
  }

  /**
   * 필수 필드 검증
   */
  static validateRequired(value: any, fieldName: string): void {
    if (value === null || value === undefined || value === '') {
      throw new BadRequestException(`${fieldName}은(는) 필수 항목입니다.`);
    }
  }
}