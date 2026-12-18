export interface VerifyPaymentRequestDTO {
    userId: string;
    userSubscriptionId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    razorpayOrderId: string;
}
