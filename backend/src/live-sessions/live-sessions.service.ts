import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../shared/database/prisma.service';
import { CreateLiveSessionDto } from './dto/create-live-session.dto';
import { UpdateLiveSessionDto } from './dto/update-live-session.dto';
import { LiveSessionStatus } from '@prisma/client';

@Injectable()
export class LiveSessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(storeId: string, createLiveSessionDto: CreateLiveSessionDto) {
    // Verify store exists
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    const scheduledAt = new Date(createLiveSessionDto.scheduledAt);
    const now = new Date();

    // Validate scheduled time
    if (scheduledAt <= now) {
      throw new BadRequestException('예약 시간은 현재 시간보다 이후여야 합니다');
    }

    return this.prisma.liveSession.create({
      data: {
        ...createLiveSessionDto,
        scheduledAt,
        storeId,
        status: LiveSessionStatus.scheduled,
      },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.liveSession.findMany({
      where: {
        status: {
          in: [LiveSessionStatus.scheduled, LiveSessionStatus.live],
        },
      },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
          take: 3,
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const liveSession = await this.prisma.liveSession.findUnique({
      where: { id },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
      },
    });

    if (!liveSession) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다');
    }

    return liveSession;
  }

  async findByStoreId(storeId: string) {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('상점을 찾을 수 없습니다');
    }

    return this.prisma.liveSession.findMany({
      where: { storeId },
      include: {
        products: {
          where: {
            isActive: true,
          },
          take: 3,
        },
      },
      orderBy: {
        scheduledAt: 'desc',
      },
    });
  }

  async update(storeId: string, id: string, updateLiveSessionDto: UpdateLiveSessionDto) {
    const liveSession = await this.prisma.liveSession.findUnique({
      where: { id },
    });

    if (!liveSession) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다');
    }

    if (liveSession.storeId !== storeId) {
      throw new ForbiddenException('해당 라이브 세션을 수정할 권한이 없습니다');
    }

    // Cannot update if already started or completed
    if (liveSession.status !== LiveSessionStatus.scheduled) {
      throw new BadRequestException('이미 시작되거나 종료된 라이브 세션은 수정할 수 없습니다');
    }

    const data: any = { ...updateLiveSessionDto };
    if (updateLiveSessionDto.scheduledAt) {
      data.scheduledAt = new Date(updateLiveSessionDto.scheduledAt);
    }

    return this.prisma.liveSession.update({
      where: { id },
      data,
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
      },
    });
  }

  async remove(storeId: string, id: string) {
    const liveSession = await this.prisma.liveSession.findUnique({
      where: { id },
    });

    if (!liveSession) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다');
    }

    if (liveSession.storeId !== storeId) {
      throw new ForbiddenException('해당 라이브 세션을 삭제할 권한이 없습니다');
    }

    // Cannot delete if already started
    if (liveSession.status !== LiveSessionStatus.scheduled) {
      throw new BadRequestException('이미 시작된 라이브 세션은 삭제할 수 없습니다');
    }

    return this.prisma.liveSession.delete({
      where: { id },
    });
  }

  async startLiveSession(storeId: string, id: string) {
    const liveSession = await this.prisma.liveSession.findUnique({
      where: { id },
    });

    if (!liveSession) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다');
    }

    if (liveSession.storeId !== storeId) {
      throw new ForbiddenException('해당 라이브 세션을 시작할 권한이 없습니다');
    }

    if (liveSession.status !== LiveSessionStatus.scheduled) {
      throw new BadRequestException('예약된 라이브 세션만 시작할 수 있습니다');
    }

    return this.prisma.liveSession.update({
      where: { id },
      data: {
        status: LiveSessionStatus.live,
        startedAt: new Date(),
      },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
      },
    });
  }

  async endLiveSession(storeId: string, id: string) {
    const liveSession = await this.prisma.liveSession.findUnique({
      where: { id },
    });

    if (!liveSession) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다');
    }

    if (liveSession.storeId !== storeId) {
      throw new ForbiddenException('해당 라이브 세션을 종료할 권한이 없습니다');
    }

    if (liveSession.status !== LiveSessionStatus.live) {
      throw new BadRequestException('진행 중인 라이브 세션만 종료할 수 있습니다');
    }

    return this.prisma.liveSession.update({
      where: { id },
      data: {
        status: LiveSessionStatus.ended,
        endedAt: new Date(),
      },
    });
  }

  async getUpcomingLiveSessions() {
    const now = new Date();
    const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    return this.prisma.liveSession.findMany({
      where: {
        status: LiveSessionStatus.scheduled,
        scheduledAt: {
          gte: now,
          lte: oneWeekLater,
        },
      },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
          take: 3,
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
      take: 20,
    });
  }

  async getLiveNowSessions() {
    return this.prisma.liveSession.findMany({
      where: {
        status: LiveSessionStatus.live,
      },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
          take: 5,
        },
      },
      orderBy: {
        startedAt: 'desc',
      },
    });
  }

  async updateStatus(storeId: string, sessionId: string, status: LiveSessionStatus) {
    // 세션이 해당 상점에 속하는지 확인
    const session = await this.prisma.liveSession.findFirst({
      where: {
        id: sessionId,
        storeId: storeId,
      },
    });

    if (!session) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다.');
    }

    const updateData: any = { status };

    // 상태에 따른 추가 필드 업데이트
    if (status === LiveSessionStatus.live) {
      updateData.startedAt = new Date();
    } else if (status === LiveSessionStatus.ended) {
      updateData.endedAt = new Date();
    }

    return this.prisma.liveSession.update({
      where: { id: sessionId },
      data: updateData,
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
      },
    });
  }

  async startStream(storeId: string, sessionId: string) {
    // 세션이 해당 상점에 속하는지 확인
    const session = await this.prisma.liveSession.findFirst({
      where: {
        id: sessionId,
        storeId: storeId,
      },
    });

    if (!session) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다.');
    }

    // 스트림 키 생성 (실제 환경에서는 더 복잡한 로직 필요)
    const streamKey = `stream_${sessionId}_${Date.now()}`;
    const hlsUrl = `${process.env.STREAM_BASE_URL || 'http://localhost:3000'}/stream/${sessionId}/playlist.m3u8`;
    const rtmpUrl = `${process.env.RTMP_BASE_URL || 'rtmp://localhost:1935'}/live/${streamKey}`;

    return this.prisma.liveSession.update({
      where: { id: sessionId },
      data: {
        status: LiveSessionStatus.live,
        startedAt: new Date(),
        streamKey,
        hlsUrl,
        rtmpUrl,
      },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
      },
    });
  }

  async endStream(storeId: string, sessionId: string) {
    // 세션이 해당 상점에 속하는지 확인
    const session = await this.prisma.liveSession.findFirst({
      where: {
        id: sessionId,
        storeId: storeId,
      },
    });

    if (!session) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다.');
    }

    return this.prisma.liveSession.update({
      where: { id: sessionId },
      data: {
        status: LiveSessionStatus.ended,
        endedAt: new Date(),
      },
      include: {
        store: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                userType: true,
              },
            },
          },
        },
        products: {
          where: {
            isActive: true,
          },
        },
      },
    });
  }

  async getStreamInfo(sessionId: string) {
    const session = await this.prisma.liveSession.findUnique({
      where: { id: sessionId },
      select: {
        id: true,
        title: true,
        status: true,
        streamKey: true,
        hlsUrl: true,
        rtmpUrl: true,
        startedAt: true,
        endedAt: true,
        store: {
          select: {
            id: true,
            name: true,
            user: {
              select: {
                id: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    if (!session) {
      throw new NotFoundException('라이브 세션을 찾을 수 없습니다.');
    }

    return session;
  }
}