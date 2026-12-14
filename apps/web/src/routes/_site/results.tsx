import { FORM_SHARE_CODE, type FormQuestion, isVoiceAnswer } from "@pww/shared";
import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, Lock } from "lucide-react";
import { useState } from "react";
import { Kicker, Ref } from "#/components/app/primitives";
import { AnswerView, PhotoStrip } from "#/components/forms/AnswerField";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { type FormResponse, type PaidForm, usePaidForms } from "#/features/paid-forms";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_site/results")({
  component: Results,
  head: () => ({ meta: [{ title: m.res_title() }, { name: "robots", content: "noindex" }] }),
});

const MAX_TRIES = 5;
const LOCK_MS = 10 * 60_000;
/** Tentativas falhadas por formulário (no browser). Com a API, o limite passa a ser do servidor. */
const tries = new Map<string, { count: number; lockedUntil: number }>();

/** Resultados partilhados com código: só respostas aprovadas, agregadas e sem nomes. */
function Results() {
  const { findByCode, responsesOf } = usePaidForms();
  const [formCode, setFormCode] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<PaidForm | null>(null);

  const submit = () => {
    const form = findByCode(formCode);
    if (!form) return setError(m.res_not_found());
    const record = tries.get(form.id) ?? { count: 0, lockedUntil: 0 };
    if (record.lockedUntil > Date.now()) {
      return setError(m.res_locked({ m: Math.ceil((record.lockedUntil - Date.now()) / 60_000) }));
    }
    if (!form.share) return setError(m.res_off());
    if (!FORM_SHARE_CODE.test(code) || code !== form.share.code) {
      const count = record.count + 1;
      tries.set(form.id, { count, lockedUntil: count >= MAX_TRIES ? Date.now() + LOCK_MS : 0 });
      return setError(
        count >= MAX_TRIES
          ? m.res_locked({ m: LOCK_MS / 60_000 })
          : m.res_wrong({ n: MAX_TRIES - count }),
      );
    }
    tries.delete(form.id);
    setError(null);
    setOpen(form);
  };

  if (open) {
    const approved = responsesOf(open.id).filter((r) => r.status === "approved");
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
        <header>
          <Kicker>
            <Ref value={open.code} className="text-teal-ink" /> ·{" "}
            {m.res_by({ name: open.ownerName || "—" })}
          </Kicker>
          <h1 className="mt-2 text-3xl font-bold">{open.title}</h1>
          <p className="mt-1 text-muted-foreground">{m.res_answers({ n: approved.length })}</p>
        </header>
        {approved.length === 0 ? (
          <p className="text-muted-foreground">{m.res_none()}</p>
        ) : (
          open.questions.map((q, index) => (
            <QuestionSummary key={q.id} index={index} question={q} responses={approved} />
          ))
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-5 px-4 py-12">
      <span className="flex size-12 items-center justify-center rounded-full bg-obsidian text-teal">
        <KeyRound className="size-5" />
      </span>
      <h1 className="text-3xl font-bold">{m.res_title()}</h1>
      <div className="flex flex-col gap-2">
        <Label htmlFor="form-code">{m.res_form_code()}</Label>
        <Input
          id="form-code"
          value={formCode}
          onChange={(e) => setFormCode(e.target.value.toUpperCase())}
          placeholder={m.res_form_code_ph()}
          maxLength={8}
          className="font-mono uppercase"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="access-code">{m.res_enter()}</Label>
        <Input
          id="access-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="h-14 text-center font-mono text-2xl tracking-[0.5em]"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <Button
        className="h-11 rounded-full"
        disabled={formCode.length < 4 || code.length !== 6}
        onClick={submit}
      >
        <Lock /> {m.res_open()}
      </Button>
    </div>
  );
}

function QuestionSummary({
  index,
  question: q,
  responses,
}: {
  index: number;
  question: FormQuestion;
  responses: FormResponse[];
}) {
  const values = responses.map((r) => r.answers[q.id]).filter((v) => v !== undefined && v !== null);
  let body: React.ReactNode;

  if (q.type === "single_choice" || q.type === "multi_choice" || q.type === "yes_no") {
    const options = q.type === "yes_no" ? [m.ff_yes(), m.ff_no()] : q.options;
    const counts = options.map(
      (option, i) =>
        values.filter((v) =>
          q.type === "yes_no"
            ? v === (i === 0)
            : Array.isArray(v)
              ? v.includes(option)
              : v === option,
        ).length,
    );
    const total = Math.max(1, values.length);
    body = (
      <ul className="flex flex-col gap-2">
        {options.map((option, i) => {
          const pct = Math.round(((counts[i] ?? 0) / total) * 100);
          return (
            <li key={option} className="flex flex-col gap-1">
              <div className="flex justify-between text-sm">
                <span>{option}</span>
                <span className="font-mono text-muted-foreground">
                  {counts[i]} · {pct}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    );
  } else if (q.type === "number") {
    const numbers = values.filter((v): v is number => typeof v === "number");
    const avg = numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 0;
    body = (
      <p className="font-mono text-sm">
        {m.res_avg({ v: avg.toLocaleString(undefined, { maximumFractionDigits: 1 }) })} · min{" "}
        {numbers.length ? Math.min(...numbers) : "—"} · max{" "}
        {numbers.length ? Math.max(...numbers) : "—"}
      </p>
    );
  } else if (q.type === "photo") {
    const photos = values.flatMap((v) => (Array.isArray(v) ? (v as string[]) : []));
    body = (
      <>
        <p className="text-sm text-muted-foreground">{m.res_photos({ n: photos.length })}</p>
        {photos.length > 0 && <PhotoStrip refs={photos} />}
      </>
    );
  } else {
    const voices = values.filter(isVoiceAnswer);
    const texts = values.filter((v): v is string => typeof v === "string" && v.trim() !== "");
    body = (
      <div className="flex flex-col gap-2">
        {texts.map((text, i) => (
          <blockquote key={i} className="border-l-2 border-teal pl-3 text-sm">
            {text}
          </blockquote>
        ))}
        {voices.length > 0 && (
          <p className="text-xs text-muted-foreground">{m.res_voice({ n: voices.length })}</p>
        )}
        {voices.map((voice) => (
          <AnswerView key={voice.voice} question={q} value={voice} />
        ))}
      </div>
    );
  }

  return (
    <section className="rounded-xl border bg-card p-5">
      <p className="flex gap-3 font-medium">
        <span className="font-mono text-xs text-teal-ink">
          {String(index + 1).padStart(2, "0")}
        </span>
        {q.title}
      </p>
      <div className="mt-4">{body}</div>
    </section>
  );
}
