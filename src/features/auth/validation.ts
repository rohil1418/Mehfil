export interface AuthValues {
  name: string;
  email: string;
  password: string;
}

export function validateAuth(mode: "login" | "signup", v: AuthValues) {
  const e: Partial<Record<keyof AuthValues, string>> = {};
  if (mode === "signup" && v.name.trim().length < 2) e.name = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (v.password.length < 8) e.password = "Password must be at least 8 characters.";
  return e;
}