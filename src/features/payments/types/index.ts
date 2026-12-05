export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: "INR";
  keyId: string;
}