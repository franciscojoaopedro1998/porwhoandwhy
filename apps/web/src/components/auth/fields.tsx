import { Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import { type ComponentProps, useState } from "react";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { m } from "#/paraglide/messages";

export function AuthField({
  id,
  label,
  error,
  aside,
  ...props
}: ComponentProps<typeof Input> & {
  id: string;
  label: string;
  error?: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      <Input
        id={id}
        className="h-12 rounded-xl text-base"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function PasswordField({
  id,
  label,
  error,
  aside,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  label: string;
  error?: string;
  aside?: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={m.password_ph()}
          autoComplete={autoComplete}
          className="h-12 rounded-xl pr-12 text-base"
          aria-invalid={Boolean(error)}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? m.hide_password() : m.show_password()}
          className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

/** Força da palavra-passe: comprimento, maiúsculas, números e símbolos. */
export function PasswordStrength({ value }: { value: string }) {
  const score = [
    value.length >= 8,
    /[A-Z]/.test(value) && /[a-z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value) || value.length >= 14,
  ].filter(Boolean).length;
  const labels = [
    m.strength_weak(),
    m.strength_weak(),
    m.strength_fair(),
    m.strength_good(),
    m.strength_great(),
  ];
  const colors = ["bg-destructive", "bg-destructive", "bg-amber-500", "bg-teal", "bg-teal"];
  if (!value) return null;
  return (
    <div className="-mt-1 flex items-center gap-3">
      <div className="grid flex-1 grid-cols-4 gap-1">
        {Array.from({ length: 4 }, (_, i) => (
          <span key={`s-${i}`} className="h-1 overflow-hidden rounded-full bg-muted">
            <motion.span
              className={`block h-full ${colors[score]}`}
              initial={false}
              animate={{ width: i < score ? "100%" : "0%" }}
              transition={{ duration: 0.3 }}
            />
          </span>
        ))}
      </div>
      <span className="w-20 text-right text-xs text-muted-foreground">{labels[score]}</span>
    </div>
  );
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
