export interface CustomerValues {
  name: string;
  email: string;
  phone: string;
}

export type FormErrors = Partial<Record<string, string>>;