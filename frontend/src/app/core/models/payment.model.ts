export type PaymentStatus = 'Pending' | 'Success' | 'Failed' | 'Refunded';
export type PaymentType = 'Payment' | 'Refund';

export interface PaymentResponseDto {
  paymentId: number;
  reservationId: number;
  amount: number;
  paymentType: PaymentType;
  paymentDate: string;
  paymentStatus: PaymentStatus;
  transactionId: string;
}
