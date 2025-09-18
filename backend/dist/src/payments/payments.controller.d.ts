import { PaymentsService } from './payments.service';
import type { PaymentRequest } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    processPayment(req: any, paymentRequest: PaymentRequest): Promise<import("./payments.service").PaymentResponse>;
    getPaymentStatus(paymentId: string, req: any): Promise<{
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
    getPaymentByOrderId(orderId: string, req: any): Promise<{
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
    cancelPayment(paymentId: string, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
