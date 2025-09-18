import { AuthService } from '../auth.service';
declare const JwtStrategy_base: new (...args: any) => any;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly authService;
    constructor(authService: AuthService);
    validate(payload: any): Promise<{
        id: string;
        phone: string;
        userType: import("@prisma/client").$Enums.UserType;
    }>;
}
export {};
