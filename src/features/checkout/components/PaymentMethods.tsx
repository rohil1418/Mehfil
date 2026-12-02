"use client";
import { useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CreditCard, Landmark, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import { Field } from "@/shared/components/ui/Field";
import { cn } from "@/shared/lib/utils";
import type { FormErrors, PaymentMethod, PaymentValues } from "../types";

const METHODS: { id: PaymentMethod; label: string; icon: LucideIcon }[] = [
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "netbanking", label: "Net banking", icon: Landmark },
  { id: "wallet", label: "Wallet", icon: Wallet },
];

const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank"];
const WALLETS = ["Paytm", "PhonePe", "Amazon Pay"];

function SelectField({
  label,
  value,
  options,
  placeholder,
  error,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  placeholder: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        aria-invalid={!!error}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary",
          error ? "border-accent" : "border-line"
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-xs text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

interface Props {
  method: PaymentMethod;
  onMethodChange: (m: PaymentMethod) => void;
  values: PaymentValues;
  errors: FormErrors;
  onChange: (field: keyof PaymentValues, value: string) => void;
}

export function PaymentMethods({ method, onMethodChange, values, errors, onChange }: Props) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-display text-2xl font-bold">Payment method</h2>

      <div role="radiogroup" aria-label="Payment method" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {METHODS.map(({ id, label, icon: Icon }) => {
          const active = method === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onMethodChange(id)}
              className={cn(
                "relative flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-colors",
                active ? "border-transparent text-white" : "border-line bg-background hover:border-primary"
              )}
            >
              {active && (
                <motion.span
                  layoutId="pay-method"
                  className="absolute inset-0 rounded-xl bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <Icon className="relative h-4 w-4" aria-hidden />
              <span className="relative">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={method}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="grid gap-4 sm:grid-cols-2"
          >
            {method === "upi" && (
              <div className="sm:col-span-2">
                <Field
                  label="UPI ID"
                  placeholder="yourname@upi"
                  autoComplete="off"
                  value={values.upiId}
                  error={errors.upiId}
                  onChange={(e) => onChange("upiId", e.target.value)}
                />
              </div>
            )}

            {method === "card" && (
              <>
                <div className="sm:col-span-2">
                  <Field
                    label="Card number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={values.cardNumber}
                    error={errors.cardNumber}
                    onChange={(e) =>
                      onChange("cardNumber", e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim())
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Field
                    label="Name on card"
                    autoComplete="cc-name"
                    value={values.cardName}
                    error={errors.cardName}
                    onChange={(e) => onChange("cardName", e.target.value)}
                  />
                </div>
                <Field
                  label="Expiry"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={values.expiry}
                  error={errors.expiry}
                  onChange={(e) => {
                    const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                    onChange("expiry", d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                  }}
                />
                <Field
                  label="CVV"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={values.cvv}
                  error={errors.cvv}
                  onChange={(e) => onChange("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))}
                />
              </>
            )}

            {method === "netbanking" && (
              <div className="sm:col-span-2">
                <SelectField
                  label="Bank"
                  placeholder="Select your bank"
                  options={BANKS}
                  value={values.bank}
                  error={errors.bank}
                  onChange={(v) => onChange("bank", v)}
                />
              </div>
            )}

            {method === "wallet" && (
              <div className="sm:col-span-2">
                <SelectField
                  label="Wallet"
                  placeholder="Select a wallet"
                  options={WALLETS}
                  value={values.wallet}
                  error={errors.wallet}
                  onChange={(v) => onChange("wallet", v)}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}