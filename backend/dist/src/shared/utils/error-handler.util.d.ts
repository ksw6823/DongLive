import { BadRequestException } from '@nestjs/common';
export declare class ErrorHandler {
    static handleDatabaseError(error: any, context?: string): never;
    static throwUnauthorized(message?: string): never;
    static throwForbidden(message?: string): never;
    static throwNotFound(resource?: string, id?: string): never;
    static throwBadRequest(message: string): never;
    static throwConflict(message: string): never;
    static validateBusinessRule(condition: boolean, message: string, ExceptionType?: typeof BadRequestException): void;
    static validateOwnership(resourceOwnerId: string, currentUserId: string, resourceName?: string): void;
    static validateRequired(value: any, fieldName: string): void;
}
