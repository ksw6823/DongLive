import { IsString, IsOptional, IsUrl, Length } from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @Length(1, 100)
  name: string;

  @IsString()
  @Length(10, 10)
  businessNumber: string;

  @IsString()
  @Length(1, 200)
  address: string;

  @IsOptional()
  @IsUrl()
  thumbnail?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  description?: string;
}