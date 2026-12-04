"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Field } from "@/shared/components/ui/Field";
import { fadeUp, stagger } from "@/shared/lib/motion";
import { authClient } from "../client";
import { validateAuth, type AuthValues } from "../validation";

type Mode = "login" | "signup";

export function AuthForm({ mode, next }: { mode: Mode; next: string }) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [values, setValues] = useState<AuthValues>({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof AuthValues, string>>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field: keyof AuthValues, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
    setFormError("");
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const found = validateAuth(mode, values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    setLoading(true);
    const { error } = isSignup
      ? await authClient.signUp.email({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
        })
      : await authClient.signIn.email({ email: values.email.trim(), password: values.password });

    if (error) {
      setFormError(error.message ?? "Something went wrong. Please try again.");
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  }

  const otherHref = `${isSignup ? "/login" : "/signup"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 md:p-8"
    >
      <motion.h1 variants={fadeUp} className="font-display text-4xl font-extrabold">
        {isSignup ? "Create your account" : "Welcome back"}
      </motion.h1>
      <motion.p variants={fadeUp} className="mt-1 text-sm text-muted">
        {isSignup ? "Sign up to book tickets and see your bookings." : "Log in to continue booking."}
      </motion.p>

      <form noValidate onSubmit={onSubmit} className="mt-6 space-y-4">
        {isSignup && (
          <motion.div variants={fadeUp}>
            <Field
              label="Full name"
              autoComplete="name"
              value={values.name}
              error={errors.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </motion.div>
        )}
        <motion.div variants={fadeUp}>
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            value={values.email}
            error={errors.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <Field
            label="Password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            value={values.password}
            error={errors.password}
            onChange={(e) => update("password", e.target.value)}
          />
        </motion.div>

        <p role="alert" className="min-h-5 text-sm text-accent">
          {formError}
        </p>

        <motion.button
          variants={fadeUp}
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-bold text-white transition-transform enabled:hover:scale-[1.02] enabled:active:scale-95 disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {isSignup ? "Creating account…" : "Logging in…"}
            </>
          ) : isSignup ? (
            "Sign up"
          ) : (
            "Log in"
          )}
        </motion.button>
      </form>

      <motion.p variants={fadeUp} className="mt-5 text-center text-sm text-muted">
        {isSignup ? "Already have an account?" : "New to Mehfil?"}{" "}
        <Link href={otherHref} className="font-bold text-primary hover:underline">
          {isSignup ? "Log in" : "Sign up"}
        </Link>
      </motion.p>
    </motion.div>
  );
}