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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LiveSessionsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const stores_service_1 = require("../stores/stores.service");
const live_sessions_service_1 = require("./live-sessions.service");
const create_live_session_dto_1 = require("./dto/create-live-session.dto");
const update_live_session_dto_1 = require("./dto/update-live-session.dto");
let LiveSessionsController = class LiveSessionsController {
    liveSessionsService;
    storesService;
    constructor(liveSessionsService, storesService) {
        this.liveSessionsService = liveSessionsService;
        this.storesService = storesService;
    }
    async create(req, createLiveSessionDto) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.create(store.id, createLiveSessionDto);
    }
    async findAll() {
        return this.liveSessionsService.findAll();
    }
    async getUpcoming() {
        return this.liveSessionsService.getUpcomingLiveSessions();
    }
    async getLiveNow() {
        return this.liveSessionsService.getLiveNowSessions();
    }
    async findOne(id) {
        return this.liveSessionsService.findOne(id);
    }
    async findByStoreId(storeId) {
        return this.liveSessionsService.findByStoreId(storeId);
    }
    async update(req, id, updateLiveSessionDto) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.update(store.id, id, updateLiveSessionDto);
    }
    async remove(req, id) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.remove(store.id, id);
    }
    async startLive(req, id) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.startLiveSession(store.id, id);
    }
    async endLive(req, id) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.endLiveSession(store.id, id);
    }
    async getMySessions(req) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.findByStoreId(store.id);
    }
    async updateStatus(req, id, body) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.updateStatus(store.id, id, body.status);
    }
    async startStream(req, id) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.startStream(store.id, id);
    }
    async endStream(req, id) {
        const store = await this.storesService.findByUserId(req.user.id);
        return this.liveSessionsService.endStream(store.id, id);
    }
    async getStreamInfo(id) {
        return this.liveSessionsService.getStreamInfo(id);
    }
};
exports.LiveSessionsController = LiveSessionsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_live_session_dto_1.CreateLiveSessionDto]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('upcoming'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "getUpcoming", null);
__decorate([
    (0, common_1.Get)('live-now'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "getLiveNow", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('store/:storeId'),
    __param(0, (0, common_1.Param)('storeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "findByStoreId", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_live_session_dto_1.UpdateLiveSessionDto]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/start'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "startLive", null);
__decorate([
    (0, common_1.Post)(':id/end'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "endLive", null);
__decorate([
    (0, common_1.Get)('my/sessions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "getMySessions", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)(':id/stream/start'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "startStream", null);
__decorate([
    (0, common_1.Post)(':id/stream/end'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "endStream", null);
__decorate([
    (0, common_1.Get)(':id/stream/info'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LiveSessionsController.prototype, "getStreamInfo", null);
exports.LiveSessionsController = LiveSessionsController = __decorate([
    (0, common_1.Controller)('live-sessions'),
    __metadata("design:paramtypes", [live_sessions_service_1.LiveSessionsService,
        stores_service_1.StoresService])
], LiveSessionsController);
//# sourceMappingURL=live-sessions.controller.js.map