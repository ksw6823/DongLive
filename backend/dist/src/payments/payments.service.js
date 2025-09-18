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
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../shared/database/prisma.service");
const client_1 = require("@prisma/client");
const error_handler_util_1 = require("../shared/utils/error-handler.util");
let PaymentsService = class PaymentsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async processPayment(paymentRequest) {
        const { orderId, amount, paymentMethod } = paymentRequest;
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                customer: {
                    select: {
                        id: true,
                        phone: true,
                    },
                },
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('주문을 찾을 수 없습니다');
        }
        if (order.status !== client_1.OrderStatus.pending) {
            throw new common_1.BadRequestException('이미 처리된 주문입니다');
        }
        if (Math.abs(order.totalAmount - amount) > 0.01) {
            throw new common_1.BadRequestException('결제 금액이 주문 금액과 일치하지 않습니다');
        }
        try {
            const paymentResult = await this.simulatePaymentProcessing(paymentRequest);
            if (paymentResult.status === 'SUCCESS') {
                await this.prisma.order.update({
                    where: { id: orderId },
                    data: {
                        status: client_1.OrderStatus.confirmed,
                        paymentMethod,
                        paidAt: new Date(),
                    },
                });
                const payment = await this.prisma.payment.create({
                    data: {
                        orderId,
                        amount,
                        paymentMethod,
                        status: 'SUCCESS',
                        transactionId: paymentResult.transactionId,
                        customerId: order.customerId,
                    },
                });
                return {
                    paymentId: payment.id,
                    orderId,
                    status: 'SUCCESS',
                    amount,
                    paymentMethod,
                    transactionId: paymentResult.transactionId,
                    message: '결제가 성공적으로 처리되었습니다',
                };
            }
            else {
                await this.updateOrderStatusSafely(orderId, client_1.OrderStatus.cancelled);
                return {
                    paymentId: `temp_${Date.now()}`,
                    orderId,
                    status: 'FAILED',
                    amount,
                    paymentMethod,
                    message: paymentResult.message || '결제 처리 중 오류가 발생했습니다',
                };
            }
        }
        catch (error) {
            await this.updateOrderStatusSafely(orderId, client_1.OrderStatus.cancelled);
            error_handler_util_1.ErrorHandler.handleDatabaseError(error, '결제 처리');
        }
    }
    async getPaymentStatus(paymentId) {
        const payment = await this.prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                order: {
                    include: {
                        customer: {
                            select: {
                                id: true,
                                phone: true,
                            },
                        },
                    },
                },
            },
        });
        if (!payment) {
            throw new common_1.NotFoundException('결제 정보를 찾을 수 없습니다');
        }
        return payment;
    }
    async getPaymentByOrderId(orderId) {
        const payment = await this.prisma.payment.findFirst({
            where: { orderId },
            include: {
                order: {
                    include: {
                        customer: {
                            select: {
                                id: true,
                                phone: true,
                            },
                        },
                    },
                },
            },
        });
        if (!payment) {
            throw new common_1.NotFoundException('해당 주문의 결제 정보를 찾을 수 없습니다');
        }
        return payment;
    }
    async cancelPayment(paymentId) {
        const payment = await this.prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                order: true,
            },
        });
        if (!payment) {
            throw new common_1.NotFoundException('결제 정보를 찾을 수 없습니다');
        }
        if (payment.status !== 'SUCCESS') {
            throw new common_1.BadRequestException('성공한 결제만 취소할 수 있습니다');
        }
        const refundResult = await this.simulateRefundProcessing(payment);
        if (refundResult.success) {
            await this.prisma.payment.update({
                where: { id: paymentId },
                data: { status: 'REFUNDED' },
            });
            await this.prisma.order.update({
                where: { id: payment.orderId },
                data: { status: client_1.OrderStatus.cancelled },
            });
            return { success: true, message: '결제가 성공적으로 취소되었습니다' };
        }
        else {
            throw new common_1.BadRequestException('결제 취소 처리 중 오류가 발생했습니다');
        }
    }
    async updateOrderStatusSafely(orderId, status) {
        try {
            await this.prisma.order.update({
                where: { id: orderId },
                data: { status },
            });
        }
        catch (error) {
            console.error(`Failed to update order ${orderId} status to ${status}:`, error);
        }
    }
    async simulatePaymentProcessing(paymentRequest) {
        const success = Math.random() < 0.8;
        if (success) {
            return {
                status: 'SUCCESS',
                transactionId: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            };
        }
        else {
            return {
                status: 'FAILED',
                message: '카드 한도 초과 또는 결제 시스템 오류',
            };
        }
    }
    async simulateRefundProcessing(payment) {
        const success = Math.random() < 0.9;
        if (success) {
            return { success: true };
        }
        else {
            return {
                success: false,
                message: '환불 처리 중 시스템 오류',
            };
        }
    }
    async validateOrderOwnership(orderId, userId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
        });
        if (!order) {
            throw new common_1.NotFoundException('주문을 찾을 수 없습니다');
        }
        if (order.customerId !== userId) {
            throw new common_1.ForbiddenException('본인의 주문만 결제할 수 있습니다');
        }
        return order;
    }
    async validatePaymentAccess(payment, userId) {
        if (payment.customerId !== userId) {
            const store = await this.prisma.store.findFirst({
                where: {
                    userId: userId,
                    orders: {
                        some: { id: payment.orderId }
                    }
                },
            });
            if (!store) {
                throw new common_1.ForbiddenException('접근 권한이 없습니다');
            }
        }
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map