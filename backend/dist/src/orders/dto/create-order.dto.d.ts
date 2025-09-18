export declare class OrderItemDto {
    productId: string;
    quantity: number;
    price: number;
}
export declare class CreateOrderDto {
    storeId: string;
    liveSessionId: string;
    items: OrderItemDto[];
    totalAmount: number;
    shippingAddress: string;
    recipientName: string;
    recipientPhone: string;
}
