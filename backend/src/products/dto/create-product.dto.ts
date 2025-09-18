import { IsString, IsNumber, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ description: '상품 이름' })
  @IsString()
  name: string;

  @ApiProperty({ description: '상품 가격' })
  @IsNumber()
  price: number;

  @ApiProperty({ description: '할인 가격', required: false })
  @IsOptional()
  @IsNumber()
  discountPrice?: number;

  @ApiProperty({ description: '재고 수량' })
  @IsNumber()
  stock: number;

  @ApiProperty({ description: '상품 카테고리' })
  @IsString()
  category: string;

  @ApiProperty({ description: '상점 ID' })
  @IsString()
  storeId: string;

  @ApiProperty({ description: '상품 이미지 URL', required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;
}