import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../shared/database/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(registerDto: RegisterDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            phone: string;
            userType: import("@prisma/client").$Enums.UserType;
        };
    }>;
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            phone: string;
            userType: import("@prisma/client").$Enums.UserType;
        };
    }>;
    private generateTokens;
    validateUser(userId: string): Promise<{
        id: string;
        phone: string;
        userType: import("@prisma/client").$Enums.UserType;
    } | null>;
}
