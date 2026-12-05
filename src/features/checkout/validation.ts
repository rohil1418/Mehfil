import type { CustomerValues, FormErrors } from "./types";

export function validateCustomer(v: CustomerValues): FormErrors {
  const e: FormErrors = {};
  if (v.name.trim().length < 2) e.name = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(v.phone)) e.phone = "Enter a valid 10-digit mobile number.";
  return e;
}