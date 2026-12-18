export interface RazorpayPaymentRequestDTO {
  razorpayOrderId: string;
  razorpaykey: string;
  amount: number | string;
  currency: string;
  name: string;
  description: string;
  receipt?: string;
}

export interface PaymentServiceResponseDTO {
  userId: string;
  userSubscriptionId: string;
  status: string; // or PaymentStatus enum if you want
  isFree: boolean;
  options?: RazorpayPaymentRequestDTO; // Present only if not free
}
