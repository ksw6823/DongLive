import { UserType } from '@prisma/client';
export declare class RegisterDto {
    phone: string;
    userType: UserType;
    businessNumber?: string;
    storeName?: string;
    address?: string;
}
