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
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StoresService } from '../stores/stores.service';
import { LiveSessionsService } from './live-sessions.service';
import { CreateLiveSessionDto } from './dto/create-live-session.dto';
import { UpdateLiveSessionDto } from './dto/update-live-session.dto';

@Controller('live-sessions')
export class LiveSessionsController {
  constructor(
    private readonly liveSessionsService: LiveSessionsService,
    private readonly storesService: StoresService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req, @Body() createLiveSessionDto: CreateLiveSessionDto) {
    // Get user's store
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.create(store.id, createLiveSessionDto);
  }

  @Get()
  async findAll() {
    return this.liveSessionsService.findAll();
  }

  @Get('upcoming')
  async getUpcoming() {
    return this.liveSessionsService.getUpcomingLiveSessions();
  }

  @Get('live-now')
  async getLiveNow() {
    return this.liveSessionsService.getLiveNowSessions();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.liveSessionsService.findOne(id);
  }

  @Get('store/:storeId')
  async findByStoreId(@Param('storeId') storeId: string) {
    return this.liveSessionsService.findByStoreId(storeId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateLiveSessionDto: UpdateLiveSessionDto,
  ) {
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.update(store.id, id, updateLiveSessionDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req, @Param('id') id: string) {
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.remove(store.id, id);
  }

  @Post(':id/start')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async startLive(@Request() req, @Param('id') id: string) {
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.startLiveSession(store.id, id);
  }

  @Post(':id/end')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async endLive(@Request() req, @Param('id') id: string) {
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.endLiveSession(store.id, id);
  }

  @Get('my/sessions')
  @UseGuards(JwtAuthGuard)
  async getMySessions(@Request() req) {
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.findByStoreId(store.id);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateStatus(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { status: 'scheduled' | 'live' | 'ended' }
  ) {
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.updateStatus(store.id, id, body.status);
  }

  @Post(':id/stream/start')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async startStream(@Request() req, @Param('id') id: string) {
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.startStream(store.id, id);
  }

  @Post(':id/stream/end')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async endStream(@Request() req, @Param('id') id: string) {
    const store = await this.storesService.findByUserId(req.user.id);
    return this.liveSessionsService.endStream(store.id, id);
  }

  @Get(':id/stream/info')
  async getStreamInfo(@Param('id') id: string) {
    return this.liveSessionsService.getStreamInfo(id);
  }
}