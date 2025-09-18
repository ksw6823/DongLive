import { PrismaService } from '../shared/database/prisma.service';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getProfile(userId: string): Promise<{
        id: string;
        phone: string;
        userType: import("@prisma/client").$Enums.UserType;
        createdAt: Date;
    }>;
    updateProfile(userId: string, updateData: UpdateUserProfileDto): Promise<{
        id: string;
        phone: string;
        userType: import("@prisma/client").$Enums.UserType;
        createdAt: Date;
    }>;
    getCurrentUser(userId: string): Promise<{
        id: string;
        phone: string;
        userType: import("@prisma/client").$Enums.UserType;
        createdAt: Date;
    }>;
}
