export type PaymentMethod = "upi" | "card" | "netbanking" | "wallet";

export interface CustomerValues {
  name: string;
  email: string;
  phone: string;
}

export interface PaymentValues {
  upiId: string;
  cardNumber: string;
  cardName: string;
  expiry: string;
  cvv: string;
  bank: string;
  wallet: string;
}

export type FormErrors = Partial<Record<string, string>>;