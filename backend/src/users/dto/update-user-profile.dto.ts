import { IsOptional, IsString, IsEmail, IsObject } from 'class-validator';

export class UpdateUserProfileDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsObject()
  preferences?: {
    notifications?: boolean;
    marketing?: boolean;
    language?: string;
    theme?: string;
  };
}