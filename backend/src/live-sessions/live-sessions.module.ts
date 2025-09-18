import { Module } from '@nestjs/common';
import { LiveSessionsService } from './live-sessions.service';
import { LiveSessionsController } from './live-sessions.controller';
import { PrismaService } from '../shared/database/prisma.service';
import { StoresService } from '../stores/stores.service';

@Module({
  controllers: [LiveSessionsController],
  providers: [LiveSessionsService, PrismaService, StoresService],
  exports: [LiveSessionsService],
})
export class LiveSessionsModule {}