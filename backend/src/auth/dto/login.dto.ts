import { IsString, IsEnum, Matches } from 'class-validator';
import { UserType } from '@prisma/client';

export class LoginDto {
  @IsString()
  @Matches(/^01[0-9]{8,9}$/, { message: '올바른 휴대폰 번호 형식이 아닙니다' })
  phone: string;

  @IsEnum(UserType)
  userType: UserType;
}