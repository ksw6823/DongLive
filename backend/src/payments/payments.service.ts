import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../shared/database/prisma.service';
import { OrderStatus } from '@prisma/client';
import { ErrorHandler } from '../shared/utils/error-handler.util';

export interface PaymentRequest {
  orderId: string;
  amount: number;
  paymentMethod: 'CARD' | 'BANK_TRANSFER';
  cardInfo?: {
    cardNumber: string;
    expiryDate: string;
    cvv: string;
    cardHolder: string;
  };
  bankInfo?: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  };
}

export interface PaymentResponse {
  paymentId: string;
  orderId: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  amount: number;
  paymentMethod: string;
  transactionId?: string;
  message?: string;
}

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 결제 처리
   */
  async processPayment(paymentRequest: PaymentRequest): Promise<PaymentResponse> {
    const { orderId, amount, paymentMethod } = paymentRequest;

    // 주문 확인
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
      throw new NotFoundException('주문을 찾을 수 없습니다');
    }

    if (order.status !== OrderStatus.pending) {
      throw new BadRequestException('이미 처리된 주문입니다');
    }

    if (Math.abs(order.totalAmount - amount) > 0.01) {
      throw new BadRequestException('결제 금액이 주문 금액과 일치하지 않습니다');
    }

    try {
      // 실제 결제 처리 시뮬레이션 (테스트용)
      const paymentResult = await this.simulatePaymentProcessing(paymentRequest);

      if (paymentResult.status === 'SUCCESS') {
        // 결제 성공 시 주문 상태 업데이트
        await this.prisma.order.update({
          where: { id: orderId },
          data: { 
            status: OrderStatus.confirmed,
            paymentMethod,
            paidAt: new Date(),
          },
        });

        // 결제 기록 생성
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
      } else {
        // 결제 실패 시 주문 상태 업데이트
        await this.updateOrderStatusSafely(orderId, OrderStatus.cancelled);

        return {
          paymentId: `temp_${Date.now()}`,
          orderId,
          status: 'FAILED',
          amount,
          paymentMethod,
          message: paymentResult.message || '결제 처리 중 오류가 발생했습니다',
        };
      }
    } catch (error) {
      // 결제 실패 시 주문 상태 업데이트
      await this.updateOrderStatusSafely(orderId, OrderStatus.cancelled);
      
      ErrorHandler.handleDatabaseError(error, '결제 처리');
    }
  }

  /**
   * 결제 상태 확인
   */
  async getPaymentStatus(paymentId: string) {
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
      throw new NotFoundException('결제 정보를 찾을 수 없습니다');
    }

    return payment;
  }

  /**
   * 주문별 결제 정보 조회
   */
  async getPaymentByOrderId(orderId: string) {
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
      throw new NotFoundException('해당 주문의 결제 정보를 찾을 수 없습니다');
    }

    return payment;
  }

  /**
   * 결제 취소
   */
  async cancelPayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        order: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('결제 정보를 찾을 수 없습니다');
    }

    if (payment.status !== 'SUCCESS') {
      throw new BadRequestException('성공한 결제만 취소할 수 있습니다');
    }

    // 결제 취소 처리 (테스트용 시뮬레이션)
    const refundResult = await this.simulateRefundProcessing(payment);

    if (refundResult.success) {
      // 결제 상태 업데이트
      await this.prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'REFUNDED' },
      });

      // 주문 상태 업데이트
      await this.prisma.order.update({
        where: { id: payment.orderId },
        data: { status: OrderStatus.cancelled },
      });

      return { success: true, message: '결제가 성공적으로 취소되었습니다' };
    } else {
      throw new BadRequestException('결제 취소 처리 중 오류가 발생했습니다');
    }
  }

  /**
   * 안전한 주문 상태 업데이트 (에러 발생 시 무시)
   */
  private async updateOrderStatusSafely(orderId: string, status: OrderStatus): Promise<void> {
    try {
      await this.prisma.order.update({
        where: { id: orderId },
        data: { status },
      });
    } catch (error) {
      // 주문 상태 업데이트 실패는 로그만 남기고 무시
      console.error(`Failed to update order ${orderId} status to ${status}:`, error);
    }
  }

  /**
   * 결제 처리 시뮬레이션 (테스트용)
   */
  private async simulatePaymentProcessing(
    paymentRequest: PaymentRequest,
  ): Promise<{
    status: 'SUCCESS' | 'FAILED';
    transactionId?: string;
    message?: string;
  }> {
    // 테스트용 랜덤 성공/실패 (80% 성공률)
    const success = Math.random() < 0.8;

    if (success) {
      return {
        status: 'SUCCESS',
        transactionId: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      };
    } else {
      return {
        status: 'FAILED',
        message: '카드 한도 초과 또는 결제 시스템 오류',
      };
    }
  }

  /**
   * 환불 처리 시뮬레이션 (테스트용)
   */
  private async simulateRefundProcessing(payment: any): Promise<{
    success: boolean;
    message?: string;
  }> {
    // 테스트용 랜덤 성공/실패 (90% 성공률)
    const success = Math.random() < 0.9;

    if (success) {
      return { success: true };
    } else {
      return {
        success: false,
        message: '환불 처리 중 시스템 오류',
      };
    }
  }

  /**
   * 주문 소유권 검증
   */
  async validateOrderOwnership(orderId: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('주문을 찾을 수 없습니다');
    }

    if (order.customerId !== userId) {
      throw new ForbiddenException('본인의 주문만 결제할 수 있습니다');
    }

    return order;
  }

  /**
   * 결제 접근 권한 검증
   */
  async validatePaymentAccess(payment: any, userId: string) {
    // 결제 소유자 또는 상점 주인만 접근 가능
    if (payment.customerId !== userId) {
      // 상점 주인인지 확인
      const store = await this.prisma.store.findFirst({
        where: { 
          userId: userId,
          orders: {
            some: { id: payment.orderId }
          }
        },
      });

      if (!store) {
        throw new ForbiddenException('접근 권한이 없습니다');
      }
    }
  }
}