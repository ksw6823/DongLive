import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../shared/database/prisma.service';
import { User } from '@prisma/client';
import { ErrorHandler } from '../shared/utils/error-handler.util';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        userType: true,
        name: true,
        email: true,
        address: true,
        preferences: true,
        createdAt: true,
        updatedAt: true,
        store: {
          select: {
            id: true,
            name: true,
            businessNumber: true,
            address: true,
            phone: true,
            description: true,
            category: true,
            businessHours: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다');
    }

    return user;
  }

  async updateProfile(userId: string, updateData: UpdateUserProfileDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException('사용자를 찾을 수 없습니다');
      }

      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          name: updateData.name,
          email: updateData.email,
          address: updateData.address,
          preferences: updateData.preferences,
        },
        select: {
          id: true,
          phone: true,
          userType: true,
          name: true,
          email: true,
          address: true,
          preferences: true,
          createdAt: true,
          updatedAt: true,
          store: {
            select: {
              id: true,
              name: true,
              businessNumber: true,
              address: true,
              phone: true,
              description: true,
              category: true,
              businessHours: true,
            },
          },
        },
      });

      return updatedUser;
    } catch (error) {
      ErrorHandler.handleDatabaseError(error, '프로필 업데이트');
    }
  }

  async getCurrentUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        userType: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다');
    }

    return user;
  }
}