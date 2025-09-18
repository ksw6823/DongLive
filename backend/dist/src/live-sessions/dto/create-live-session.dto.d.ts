import { LiveSessionStatus } from '@prisma/client';
export declare class CreateLiveSessionDto {
    title?: string;
    description?: string;
    scheduledAt: string;
    duration: number;
    thumbnail?: string;
    status?: LiveSessionStatus;
}
