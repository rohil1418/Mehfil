import "server-only";
import Razorpay from "razorpay";

export function getKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error("Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in .env");
  return { keyId, keySecret };
}

let client: Razorpay | undefined;

export function getRazorpay() {
  if (!client) {
    const { keyId, keySecret } = getKeys();
    client = new Razorpay({ key_id: keyId, key_secret: keySecret });
  }
  return client;
}