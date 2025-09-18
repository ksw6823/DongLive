"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LiveSessionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../shared/database/prisma.service");
const client_1 = require("@prisma/client");
let LiveSessionsService = class LiveSessionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(storeId, createLiveSessionDto) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
        }
        const scheduledAt = new Date(createLiveSessionDto.scheduledAt);
        const now = new Date();
        if (scheduledAt <= now) {
            throw new common_1.BadRequestException('예약 시간은 현재 시간보다 이후여야 합니다');
        }
        return this.prisma.liveSession.create({
            data: {
                ...createLiveSessionDto,
                scheduledAt,
                storeId,
                status: client_1.LiveSessionStatus.scheduled,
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
                    in: [client_1.LiveSessionStatus.scheduled, client_1.LiveSessionStatus.live],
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다');
        }
        return liveSession;
    }
    async findByStoreId(storeId) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('상점을 찾을 수 없습니다');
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
    async update(storeId, id, updateLiveSessionDto) {
        const liveSession = await this.prisma.liveSession.findUnique({
            where: { id },
        });
        if (!liveSession) {
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다');
        }
        if (liveSession.storeId !== storeId) {
            throw new common_1.ForbiddenException('해당 라이브 세션을 수정할 권한이 없습니다');
        }
        if (liveSession.status !== client_1.LiveSessionStatus.scheduled) {
            throw new common_1.BadRequestException('이미 시작되거나 종료된 라이브 세션은 수정할 수 없습니다');
        }
        const data = { ...updateLiveSessionDto };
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
    async remove(storeId, id) {
        const liveSession = await this.prisma.liveSession.findUnique({
            where: { id },
        });
        if (!liveSession) {
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다');
        }
        if (liveSession.storeId !== storeId) {
            throw new common_1.ForbiddenException('해당 라이브 세션을 삭제할 권한이 없습니다');
        }
        if (liveSession.status !== client_1.LiveSessionStatus.scheduled) {
            throw new common_1.BadRequestException('이미 시작된 라이브 세션은 삭제할 수 없습니다');
        }
        return this.prisma.liveSession.delete({
            where: { id },
        });
    }
    async startLiveSession(storeId, id) {
        const liveSession = await this.prisma.liveSession.findUnique({
            where: { id },
        });
        if (!liveSession) {
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다');
        }
        if (liveSession.storeId !== storeId) {
            throw new common_1.ForbiddenException('해당 라이브 세션을 시작할 권한이 없습니다');
        }
        if (liveSession.status !== client_1.LiveSessionStatus.scheduled) {
            throw new common_1.BadRequestException('예약된 라이브 세션만 시작할 수 있습니다');
        }
        return this.prisma.liveSession.update({
            where: { id },
            data: {
                status: client_1.LiveSessionStatus.live,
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
    async endLiveSession(storeId, id) {
        const liveSession = await this.prisma.liveSession.findUnique({
            where: { id },
        });
        if (!liveSession) {
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다');
        }
        if (liveSession.storeId !== storeId) {
            throw new common_1.ForbiddenException('해당 라이브 세션을 종료할 권한이 없습니다');
        }
        if (liveSession.status !== client_1.LiveSessionStatus.live) {
            throw new common_1.BadRequestException('진행 중인 라이브 세션만 종료할 수 있습니다');
        }
        return this.prisma.liveSession.update({
            where: { id },
            data: {
                status: client_1.LiveSessionStatus.ended,
                endedAt: new Date(),
            },
        });
    }
    async getUpcomingLiveSessions() {
        const now = new Date();
        const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        return this.prisma.liveSession.findMany({
            where: {
                status: client_1.LiveSessionStatus.scheduled,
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
                status: client_1.LiveSessionStatus.live,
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
    async updateStatus(storeId, sessionId, status) {
        const session = await this.prisma.liveSession.findFirst({
            where: {
                id: sessionId,
                storeId: storeId,
            },
        });
        if (!session) {
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다.');
        }
        const updateData = { status };
        if (status === client_1.LiveSessionStatus.live) {
            updateData.startedAt = new Date();
        }
        else if (status === client_1.LiveSessionStatus.ended) {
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
    async startStream(storeId, sessionId) {
        const session = await this.prisma.liveSession.findFirst({
            where: {
                id: sessionId,
                storeId: storeId,
            },
        });
        if (!session) {
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다.');
        }
        const streamKey = `stream_${sessionId}_${Date.now()}`;
        const hlsUrl = `${process.env.STREAM_BASE_URL || 'http://localhost:3000'}/stream/${sessionId}/playlist.m3u8`;
        const rtmpUrl = `${process.env.RTMP_BASE_URL || 'rtmp://localhost:1935'}/live/${streamKey}`;
        return this.prisma.liveSession.update({
            where: { id: sessionId },
            data: {
                status: client_1.LiveSessionStatus.live,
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
    async endStream(storeId, sessionId) {
        const session = await this.prisma.liveSession.findFirst({
            where: {
                id: sessionId,
                storeId: storeId,
            },
        });
        if (!session) {
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다.');
        }
        return this.prisma.liveSession.update({
            where: { id: sessionId },
            data: {
                status: client_1.LiveSessionStatus.ended,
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
    async getStreamInfo(sessionId) {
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
            throw new common_1.NotFoundException('라이브 세션을 찾을 수 없습니다.');
        }
        return session;
    }
};
exports.LiveSessionsService = LiveSessionsService;
exports.LiveSessionsService = LiveSessionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LiveSessionsService);
//# sourceMappingURL=live-sessions.service.js.map