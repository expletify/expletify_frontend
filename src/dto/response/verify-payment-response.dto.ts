export interface VerifyPaymentResponseDTO {
    success: boolean;
    data: {
        paymentVerified: boolean;
        paymentId: string;
        orderId: string;
        redirectTo: string;
    };
}
