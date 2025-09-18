"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../shared/database/prisma.service");
let AuthService = class AuthService {
    prisma;
    jwtService;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(registerDto) {
        const { phone, userType, businessNumber, storeName, address } = registerDto;
        const existingUser = await this.prisma.user.findUnique({
            where: { phone },
        });
        if (existingUser) {
            throw new common_1.UnauthorizedException('이미 가입된 휴대폰 번호입니다');
        }
        if (userType === 'merchant') {
            if (!businessNumber || !storeName || !address) {
                throw new common_1.UnauthorizedException('사업자 번호, 상점명, 주소는 필수 입력 항목입니다');
            }
        }
        const user = await this.prisma.user.create({
            data: {
                phone,
                userType,
            },
        });
        if (userType === 'merchant') {
            await this.prisma.store.create({
                data: {
                    userId: user.id,
                    businessNumber: businessNumber,
                    name: storeName,
                    address: address,
                },
            });
        }
        const tokens = await this.generateTokens(user.id, user.userType);
        return {
            user: {
                id: user.id,
                phone: user.phone,
                userType: user.userType,
            },
            ...tokens,
        };
    }
    async login(loginDto) {
        const { phone, userType } = loginDto;
        const user = await this.prisma.user.findUnique({
            where: { phone },
        });
        if (!user || user.userType !== userType) {
            throw new common_1.UnauthorizedException('일치하는 사용자 정보가 없습니다');
        }
        const tokens = await this.generateTokens(user.id, user.userType);
        return {
            user: {
                id: user.id,
                phone: user.phone,
                userType: user.userType,
            },
            ...tokens,
        };
    }
    async generateTokens(userId, userType) {
        const accessToken = this.jwtService.sign({ userId, userType }, { expiresIn: '15m', secret: process.env.JWT_SECRET });
        const refreshToken = this.jwtService.sign({ userId, userType }, { expiresIn: '7d', secret: process.env.REFRESH_SECRET });
        return { accessToken, refreshToken };
    }
    async validateUser(userId) {
        return this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                phone: true,
                userType: true,
            },
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map