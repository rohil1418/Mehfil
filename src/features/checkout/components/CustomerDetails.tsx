import { Field } from "@/shared/components/ui/Field";
import type { CustomerValues, FormErrors } from "../types";

interface Props {
  values: CustomerValues;
  errors: FormErrors;
  onChange: (field: keyof CustomerValues, value: string) => void;
}

export function CustomerDetails({ values, errors, onChange }: Props) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-display text-2xl font-bold">Your details</h2>
      <p className="text-sm text-muted">Your tickets will be sent to this email.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field
            label="Full name"
            autoComplete="name"
            value={values.name}
            error={errors.name}
            onChange={(e) => onChange("name", e.target.value)}
          />
        </div>
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errors.email}
          onChange={(e) => onChange("email", e.target.value)}
        />
        <Field
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          maxLength={10}
          value={values.phone}
          error={errors.phone}
          onChange={(e) => onChange("phone", e.target.value.replace(/\D/g, ""))}
        />
      </div>
    </section>
  );
}