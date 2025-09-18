import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../shared/database/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { phone, userType, businessNumber, storeName, address } = registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { phone },
    });

    if (existingUser) {
      throw new UnauthorizedException('이미 가입된 휴대폰 번호입니다');
    }

    // Validate merchant fields
    if (userType === 'merchant') {
      if (!businessNumber || !storeName || !address) {
        throw new UnauthorizedException('사업자 번호, 상점명, 주소는 필수 입력 항목입니다');
      }
    }

    // Create user
    const user = await this.prisma.user.create({
      data: {
        phone,
        userType,
      },
    });

    // If merchant, create store
    if (userType === 'merchant') {
      await this.prisma.store.create({
        data: {
          userId: user.id,
          businessNumber: businessNumber!,
          name: storeName!,
          address: address!,
        },
      });
    }

    // Generate tokens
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

  async login(loginDto: LoginDto) {
    const { phone, userType } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { phone },
    });

    if (!user || user.userType !== userType) {
      throw new UnauthorizedException('일치하는 사용자 정보가 없습니다');
    }

    // Generate tokens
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

  private async generateTokens(userId: string, userType: string) {
    const accessToken = this.jwtService.sign(
      { userId, userType },
      { expiresIn: '15m', secret: process.env.JWT_SECRET },
    );

    const refreshToken = this.jwtService.sign(
      { userId, userType },
      { expiresIn: '7d', secret: process.env.REFRESH_SECRET },
    );

    return { accessToken, refreshToken };
  }

  async validateUser(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        userType: true,
      },
    });
  }
}