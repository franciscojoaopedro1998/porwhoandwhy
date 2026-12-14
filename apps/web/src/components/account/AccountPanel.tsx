import { Check, KeyRound } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Panel } from "#/components/app/primitives";
import { PasswordField, PasswordStrength } from "#/components/auth/fields";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import {
  PROVIDER_LABEL,
  setAccountPassword,
  updateAccountName,
  useSession,
} from "#/features/session";
import { m } from "#/paraglide/messages";

/** Completar a conta depois do registo rápido: nome e palavra-passe. */
export function AccountPanel() {
  const id = useId();
  const session = useSession();
  const [name, setName] = useState(session?.user.name ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  if (!session) return null;
  const social = session.user.provider !== "email";
  const passwordOk = password.length >= 8 && password === confirm;

  return (
    <Panel title={m.account_title()}>
      <div className="grid gap-8 lg:grid-cols-2">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim().length < 2) return toast.error(m.error_name());
            updateAccountName(name);
            toast.success(m.settings_saved());
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-name`}>{m.name_label()}</Label>
            <Input
              id={`${id}-name`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11"
            />
            {!session.nameSet && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {m.account_name_provisional()}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-email`}>{m.email_label()}</Label>
            <Input
              id={`${id}-email`}
              value={session.user.email}
              readOnly
              className="h-11 bg-muted"
            />
            <p className="text-xs text-muted-foreground">
              {m.account_signed_with({ provider: PROVIDER_LABEL[session.user.provider] })}
            </p>
          </div>
          <Button type="submit" className="self-start rounded-full">
            <Check /> {m.settings_save()}
          </Button>
        </form>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!passwordOk)
              return toast.error(
                password.length < 8 ? m.error_password() : m.account_password_mismatch(),
              );
            setAccountPassword();
            setPassword("");
            setConfirm("");
            toast.success(m.account_password_saved());
          }}
        >
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-muted-foreground" />
            <p className="font-medium">
              {session.hasPassword ? m.account_password_change() : m.account_password_create()}
            </p>
          </div>
          <p className="-mt-2 text-sm text-muted-foreground">
            {social && !session.hasPassword
              ? m.account_password_social_hint({ provider: PROVIDER_LABEL[session.user.provider] })
              : m.account_password_hint()}
          </p>
          <PasswordField
            id={`${id}-pw`}
            label={m.password_label()}
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
          />
          <PasswordStrength value={password} />
          <PasswordField
            id={`${id}-pw2`}
            label={m.account_password_confirm()}
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
          />
          <Button
            type="submit"
            variant="outline"
            className="self-start rounded-full"
            disabled={!password}
          >
            {session.hasPassword ? m.account_password_change() : m.account_password_create()}
          </Button>
        </form>
      </div>
    </Panel>
  );
}
