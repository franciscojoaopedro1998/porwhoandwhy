import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { AuthField, isEmail, PasswordField } from "#/components/auth/fields";
import { OrDivider, SocialButtons } from "#/components/auth/SocialButtons";
import { Button } from "#/components/ui/button";
import { safeRedirect, signIn } from "#/features/session";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_auth/login")({
  component: Login,
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
});

function Login() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const id = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);

  const errors = {
    email: !isEmail(email) ? m.error_email() : undefined,
    password: password.length < 8 ? m.error_password() : undefined,
  };
  const done = () => navigate({ href: safeRedirect(redirect) });

  return (
    <div className="mt-8 lg:mt-0">
      <h1 className="text-3xl font-bold">{m.login_title()}</h1>
      <p className="mt-2 text-muted-foreground">{m.login_subtitle()}</p>

      <div className="mt-8 flex flex-col gap-5">
        <SocialButtons onSignedIn={done} />
        <OrDivider />
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
            if (errors.email || errors.password) return;
            setPending(true);
            setTimeout(() => {
              const local = email.split("@")[0] ?? "";
              const name = signIn("email", {
                hasPassword: true,
                email,
                name: local.charAt(0).toUpperCase() + local.slice(1),
              });
              toast.success(m.welcome_toast({ name }));
              done();
            }, 700);
          }}
        >
          <AuthField
            id={`${id}-email`}
            label={m.email_label()}
            type="email"
            autoComplete="email"
            placeholder={m.email_ph()}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={submitted ? errors.email : undefined}
          />
          <PasswordField
            id={`${id}-password`}
            label={m.password_label()}
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            error={submitted ? errors.password : undefined}
            aside={
              <Link
                to="/recover"
                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {m.forgot_password()}
              </Link>
            }
          />
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-4 rounded accent-[var(--pww-teal)]"
            />
            {m.remember_me()}
          </label>
          <Button type="submit" className="h-12 rounded-full text-base" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />} {m.login_submit()}
          </Button>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          {m.no_account()}{" "}
          <Link
            to="/signup"
            search={{ redirect }}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {m.nav_signup()}
          </Link>
        </p>
      </div>
    </div>
  );
}
