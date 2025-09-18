import { IsString, IsOptional, IsEnum, IsDateString, IsNumber, Min, Max } from 'class-validator';
import { LiveSessionStatus } from '@prisma/client';

export class CreateLiveSessionDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsDateString()
  scheduledAt: string;

  @IsNumber()
  @Min(1)
  @Max(480) // 8 hours max
  duration: number;

  @IsString()
  @IsOptional()
  thumbnail?: string;

  @IsEnum(LiveSessionStatus)
  @IsOptional()
  status?: LiveSessionStatus;
}