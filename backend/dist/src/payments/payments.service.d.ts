import { PrismaService } from '../shared/database/prisma.service';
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
export declare class PaymentsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    processPayment(paymentRequest: PaymentRequest): Promise<PaymentResponse>;
    getPaymentStatus(paymentId: string): Promise<{
        order: {
            customer: {
                id: string;
                phone: string;
            };
        } & {
            id: string;
            customerId: string;
            paymentMethod: string | null;
            status: import("@prisma/client").$Enums.OrderStatus;
            createdAt: Date;
            storeId: string;
            liveSessionId: string | null;
            totalAmount: number;
            pickupTime: Date;
            paidAt: Date | null;
            items: import("@prisma/client/runtime/library").JsonValue;
        };
    } & {
        id: string;
        orderId: string;
        customerId: string;
        amount: number;
        paymentMethod: string;
        status: string;
        transactionId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getPaymentByOrderId(orderId: string): Promise<{
        order: {
            customer: {
                id: string;
                phone: string;
            };
        } & {
            id: string;
            customerId: string;
            paymentMethod: string | null;
            status: import("@prisma/client").$Enums.OrderStatus;
            createdAt: Date;
            storeId: string;
            liveSessionId: string | null;
            totalAmount: number;
            pickupTime: Date;
            paidAt: Date | null;
            items: import("@prisma/client/runtime/library").JsonValue;
        };
    } & {
        id: string;
        orderId: string;
        customerId: string;
        amount: number;
        paymentMethod: string;
        status: string;
        transactionId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    cancelPayment(paymentId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    private updateOrderStatusSafely;
    private simulatePaymentProcessing;
    private simulateRefundProcessing;
    validateOrderOwnership(orderId: string, userId: string): Promise<{
        id: string;
        customerId: string;
        paymentMethod: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        createdAt: Date;
        storeId: string;
        liveSessionId: string | null;
        totalAmount: number;
        pickupTime: Date;
        paidAt: Date | null;
        items: import("@prisma/client/runtime/library").JsonValue;
    }>;
    validatePaymentAccess(payment: any, userId: string): Promise<void>;
}
