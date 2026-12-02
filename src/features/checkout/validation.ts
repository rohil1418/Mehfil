import type { CustomerValues, FormErrors, PaymentMethod, PaymentValues } from "./types";

function luhn(num: string) {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function isValidExpiry(v: string) {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

export function validateCustomer(v: CustomerValues): FormErrors {
  const e: FormErrors = {};
  if (v.name.trim().length < 2) e.name = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(v.phone)) e.phone = "Enter a valid 10-digit mobile number.";
  return e;
}

export function validatePayment(method: PaymentMethod, v: PaymentValues): FormErrors {
  const e: FormErrors = {};
  switch (method) {
    case "upi":
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v.upiId.trim())) e.upiId = "Enter a valid UPI ID, like name@upi.";
      break;
    case "card": {
      const digits = v.cardNumber.replace(/\s/g, "");
      if (digits.length < 13 || !luhn(digits)) e.cardNumber = "Enter a valid card number.";
      if (v.cardName.trim().length < 2) e.cardName = "Enter the name on the card.";
      if (!isValidExpiry(v.expiry)) e.expiry = "Enter a valid expiry (MM/YY).";
      if (!/^\d{3,4}$/.test(v.cvv)) e.cvv = "Enter a valid CVV.";
      break;
    }
    case "netbanking":
      if (!v.bank) e.bank = "Select your bank.";
      break;
    case "wallet":
      if (!v.wallet) e.wallet = "Select a wallet.";
      break;
  }
  return e;
}