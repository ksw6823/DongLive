import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentsService } from './payments.service';
import type { PaymentRequest } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('process')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async processPayment(@Request() req, @Body() paymentRequest: PaymentRequest) {
    // 사용자 인증 확인 (주문 소유자만 결제 가능)
    const order = await this.paymentsService.validateOrderOwnership(
      paymentRequest.orderId,
      req.user.id,
    );
    
    return this.paymentsService.processPayment(paymentRequest);
  }

  @Get('status/:paymentId')
  @UseGuards(JwtAuthGuard)
  async getPaymentStatus(@Param('paymentId') paymentId: string, @Request() req) {
    const payment = await this.paymentsService.getPaymentStatus(paymentId);
    
    // 결제 소유자 또는 상점 주인만 조회 가능
    await this.paymentsService.validatePaymentAccess(payment, req.user.id);
    
    return payment;
  }

  @Get('order/:orderId')
  @UseGuards(JwtAuthGuard)
  async getPaymentByOrderId(@Param('orderId') orderId: string, @Request() req) {
    const payment = await this.paymentsService.getPaymentByOrderId(orderId);
    
    // 결제 소유자 또는 상점 주인만 조회 가능
    await this.paymentsService.validatePaymentAccess(payment, req.user.id);
    
    return payment;
  }

  @Post('cancel/:paymentId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async cancelPayment(@Param('paymentId') paymentId: string, @Request() req) {
    const payment = await this.paymentsService.getPaymentStatus(paymentId);
    
    // 결제 소유자만 취소 가능
    if (payment.customerId !== req.user.id) {
      throw new HttpException(
        '본인의 결제만 취소할 수 있습니다',
        HttpStatus.FORBIDDEN,
      );
    }
    
    return this.paymentsService.cancelPayment(paymentId);
  }
}