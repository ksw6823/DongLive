import { UsersService } from './users.service';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<{
        id: string;
        phone: string;
        userType: import("@prisma/client").$Enums.UserType;
        createdAt: Date;
    }>;
    updateProfile(req: any, updateUserProfileDto: UpdateUserProfileDto): Promise<{
        id: string;
        phone: string;
        userType: import("@prisma/client").$Enums.UserType;
        createdAt: Date;
    }>;
    getCurrentUser(req: any): Promise<{
        id: string;
        phone: string;
        userType: import("@prisma/client").$Enums.UserType;
        createdAt: Date;
    }>;
}
