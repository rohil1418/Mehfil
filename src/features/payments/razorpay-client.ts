import type { PaymentOrder } from "./types";

interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  timeout?: number;
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", cb: (r: { error: { description: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export function loadRazorpay(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export type CheckoutOutcome =
  | { status: "paid"; paymentId: string; signature: string }
  | { status: "dismissed" };

export function openCheckout(opts: {
  order: PaymentOrder;
  description: string;
  prefill: { name: string; email: string; contact: string };
  timeoutSeconds: number;
  onFailure?: (message: string) => void;
}): Promise<CheckoutOutcome> {
  return new Promise((resolve) => {
    const rzp = new window.Razorpay!({
      key: opts.order.keyId,
      amount: opts.order.amount,
      currency: opts.order.currency,
      order_id: opts.order.orderId,
      name: "Mehfil",
      description: opts.description,
      prefill: opts.prefill,
      theme: { color: "#3B1C8C" },
      timeout: opts.timeoutSeconds,
      handler: (r) => resolve({ status: "paid", paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
      modal: { ondismiss: () => resolve({ status: "dismissed" }) },
    });
    rzp.on("payment.failed", (r) => opts.onFailure?.(r.error.description));
    rzp.open();
  });
}