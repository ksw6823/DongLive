"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorHandler = void 0;
const common_1 = require("@nestjs/common");
class ErrorHandler {
    static handleDatabaseError(error, context) {
        const contextMessage = context ? `${context}: ` : '';
        if (error.code) {
            switch (error.code) {
                case 'P2002':
                    throw new common_1.ConflictException(`${contextMessage}이미 존재하는 데이터입니다.`);
                case 'P2025':
                    throw new common_1.NotFoundException(`${contextMessage}요청한 데이터를 찾을 수 없습니다.`);
                case 'P2003':
                    throw new common_1.BadRequestException(`${contextMessage}참조 무결성 제약 조건 위반입니다.`);
                default:
                    throw new common_1.InternalServerErrorException(`${contextMessage}데이터베이스 오류가 발생했습니다.`);
            }
        }
        if (error.message) {
            throw new common_1.BadRequestException(`${contextMessage}${error.message}`);
        }
        throw new common_1.InternalServerErrorException(`${contextMessage}알 수 없는 오류가 발생했습니다.`);
    }
    static throwUnauthorized(message = '인증이 필요합니다.') {
        throw new common_1.UnauthorizedException(message);
    }
    static throwForbidden(message = '접근 권한이 없습니다.') {
        throw new common_1.ForbiddenException(message);
    }
    static throwNotFound(resource = '리소스', id) {
        const message = id
            ? `${resource}(ID: ${id})를 찾을 수 없습니다.`
            : `${resource}를 찾을 수 없습니다.`;
        throw new common_1.NotFoundException(message);
    }
    static throwBadRequest(message) {
        throw new common_1.BadRequestException(message);
    }
    static throwConflict(message) {
        throw new common_1.ConflictException(message);
    }
    static validateBusinessRule(condition, message, ExceptionType = common_1.BadRequestException) {
        if (!condition) {
            throw new ExceptionType(message);
        }
    }
    static validateOwnership(resourceOwnerId, currentUserId, resourceName = '리소스') {
        if (resourceOwnerId !== currentUserId) {
            throw new common_1.ForbiddenException(`이 ${resourceName}에 대한 접근 권한이 없습니다.`);
        }
    }
    static validateRequired(value, fieldName) {
        if (value === null || value === undefined || value === '') {
            throw new common_1.BadRequestException(`${fieldName}은(는) 필수 항목입니다.`);
        }
    }
}
exports.ErrorHandler = ErrorHandler;
//# sourceMappingURL=error-handler.util.js.map