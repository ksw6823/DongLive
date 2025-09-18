import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Request,
  HttpCode,
  HttpStatus 
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req, @Body() createStoreDto: CreateStoreDto) {
    return this.storesService.create(req.user.id, createStoreDto);
  }

  @Get()
  async findAll() {
    return this.storesService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.storesService.findOne(id);
  }

  @Get('my/store')
  @UseGuards(JwtAuthGuard)
  async findMyStore(@Request() req) {
    return this.storesService.findByUserId(req.user.id);
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  async update(@Request() req, @Body() updateStoreDto: UpdateStoreDto) {
    return this.storesService.update(req.user.id, updateStoreDto);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req) {
    return this.storesService.remove(req.user.id);
  }

  @Get(':id/stats')
  async getStoreStats(@Param('id') id: string) {
    return this.storesService.getStoreStats(id);
  }

  @Get('user/:userId')
  async findByUserId(@Param('userId') userId: string) {
    return this.storesService.findByUserId(userId);
  }
}