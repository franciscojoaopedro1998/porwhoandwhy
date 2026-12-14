import {
  AngolanBI,
  AngolanMobile,
  answerErrors,
  estimatedMinutes,
  type FormAnswer,
  type FormQuestion,
  maskBI,
  minSeconds,
} from "@pww/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Send, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { EmptyState, Kicker, Ref } from "#/components/app/primitives";
import { AnswerField } from "#/components/forms/AnswerField";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import {
  clearFillProgress,
  saveFillProgress,
  submitResponse,
  usePaidForms,
  verifyBI,
  verifyPhone,
} from "#/features/paid-forms";
import { formatAOA } from "#/lib/format";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/forms/$id/")({ component: FillForm });

const ATTENTION_ID = "__attention__";
const hash = (text: string) => [...text].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Responder a um formulário pago: uma pergunta de cada vez, com pergunta de atenção e tempo mínimo. */
function FillForm() {
  const { id } = Route.useParams();
  const { getForm, verified, spotsLeft, myResponseTo, progress } = usePaidForms();
  const form = getForm(id);
  const [step, setStep] = useState(-1); // -1 = apresentação
  const [answers, setAnswers] = useState<Record<string, FormAnswer>>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const startedAt = useRef(0);

  const words = m.ff_attention_words().split("|");
  const target = words[hash(id) % words.length] ?? words[0] ?? "";
  const steps = useMemo<FormQuestion[]>(() => {
    if (!form) return [];
    const list = [...form.questions];
    list.splice(Math.ceil(list.length / 2), 0, {
      id: ATTENTION_ID,
      type: "single_choice",
      title: m.ff_attention({ w: target }),
      required: true,
      options: words,
    });
    return list;
  }, [form, target, words]);

  // Guardar o progresso: quem sai a meio continua onde parou.
  useEffect(() => {
    if (step < 0 || done) return;
    const timer = setTimeout(
      () => saveFillProgress(id, { answers, step, startedAt: startedAt.current }),
      400,
    );
    return () => clearTimeout(timer);
  }, [id, answers, step, done]);

  if (!form) return <EmptyState title={m.res_not_found()} body="" />;

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
      <Link to="/forms">
        <ArrowLeft /> {m.ff_back()}
      </Link>
    </Button>
  );

  if (done) {
    return (
      <Shell>
        <span className="flex size-14 items-center justify-center rounded-full bg-teal text-obsidian">
          <Check className="size-7" strokeWidth={3} />
        </span>
        <h1 className="text-3xl font-bold">{m.ff_done_title()}</h1>
        <p className="text-muted-foreground">{m.pub_rule_4()}</p>
        {back}
      </Shell>
    );
  }

  const gate =
    form.owner === "me"
      ? m.ff_own()
      : myResponseTo(form.id)
        ? m.ff_already()
        : form.status !== "published"
          ? m.ff_closed()
          : spotsLeft(form) < 1
            ? m.ff_full()
            : null;
  if (gate) {
    return (
      <Shell>
        <p className="text-lg">{gate}</p>
        {back}
      </Shell>
    );
  }
  if (!verified) return <VerifyIdentity />;

  const saved = progress[form.id];
  const question = step >= 0 ? steps[step] : undefined;
  const last = step === steps.length - 1;

  const next = () => {
    if (!question) return;
    if (
      question.id === ATTENTION_ID
        ? answers[ATTENTION_ID] == null
        : answerErrors([question], answers)[question.id]
    ) {
      setError(m.ff_required());
      return;
    }
    setError(null);
    if (!last) {
      setStep(step + 1);
      return;
    }
    if (answers[ATTENTION_ID] !== target) {
      setError(m.ff_attention_failed());
      return;
    }
    const seconds = Math.round((Date.now() - startedAt.current) / 1000);
    if (seconds < minSeconds(form.questions.length)) {
      setError(m.ff_too_fast());
      return;
    }
    const { [ATTENTION_ID]: _attention, ...clean } = answers;
    submitResponse(form.id, clean, seconds);
    setDone(true);
  };

  if (!question) {
    return (
      <Shell>
        {back}
        <Kicker>
          <Ref value={form.code} className="text-teal-ink" /> ·{" "}
          {m.forms_by({ name: form.ownerName })}
        </Kicker>
        <h1 className="text-3xl font-bold sm:text-4xl">{form.title}</h1>
        <p className="text-muted-foreground">{form.description}</p>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-teal/12 px-3 py-1 font-mono text-teal-ink">
            {m.forms_reward({ v: formatAOA(form.reward) })}
          </span>
          <span className="rounded-full border px-3 py-1">
            {m.forms_questions({ n: form.questions.length })}
          </span>
          <span className="rounded-full border px-3 py-1">
            {m.forms_minutes({ n: estimatedMinutes(form.questions) })}
          </span>
        </div>
        <p className="flex items-start gap-2 rounded-lg border-l-2 border-teal bg-teal/6 px-4 py-2 text-sm">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-ink" /> {m.ff_rule()}
        </p>
        <p className="text-xs text-muted-foreground">{m.ff_saved_hint()}</p>
        <div className="flex flex-wrap gap-2">
          {saved ? (
            <>
              <Button
                className="rounded-full"
                onClick={() => {
                  setAnswers(saved.answers);
                  startedAt.current = saved.startedAt || Date.now();
                  setStep(Math.min(saved.step, steps.length - 1));
                }}
              >
                {m.ff_resume({ n: Math.min(saved.step + 1, steps.length), total: steps.length })}{" "}
                <ArrowRight />
              </Button>
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  clearFillProgress(form.id);
                  setAnswers({});
                  startedAt.current = Date.now();
                  setStep(0);
                }}
              >
                {m.ff_restart()}
              </Button>
            </>
          ) : (
            <Button
              className="rounded-full"
              onClick={() => {
                startedAt.current = Date.now();
                setStep(0);
              }}
            >
              {m.ff_start()} <ArrowRight />
            </Button>
          )}
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="flex items-center justify-between gap-3">
        <Ref value={form.code} />
        <span className="font-mono text-xs text-muted-foreground">
          {String(step + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
        </span>
      </div>
      <div className="flex gap-1" aria-hidden>
        {steps.map((q, index) => (
          <span
            key={q.id}
            className={cn("h-1 flex-1 rounded-full", index <= step ? "bg-foreground" : "bg-border")}
          />
        ))}
      </div>
      <h2 className="font-heading text-2xl font-bold">
        {question.title}
        {question.required && <span className="text-teal"> *</span>}
      </h2>
      {question.help && <p className="text-sm text-muted-foreground">{question.help}</p>}
      <AnswerField
        question={question}
        value={answers[question.id]}
        onChange={(value) => {
          setError(null);
          setAnswers((prev) => ({ ...prev, [question.id]: value }));
        }}
      />
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        {step > 0 && (
          <Button variant="outline" className="rounded-full" onClick={() => setStep(step - 1)}>
            <ArrowLeft />
          </Button>
        )}
        <Button
          className={cn("flex-1 rounded-full", last && "bg-teal text-obsidian hover:bg-teal/90")}
          onClick={next}
        >
          {last ? (
            <>
              <Send /> {m.ff_send()}
            </>
          ) : (
            <>
              {m.ff_next()} <ArrowRight />
            </>
          )}
        </Button>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start gap-5 [&>*]:w-full [&>a]:w-fit [&>button]:w-auto">
      {children}
    </div>
  );
}

/** Telefone (código por SMS) e BI: uma pessoa, uma conta. Do BI guarda-se só a versão mascarada. */
function VerifyIdentity() {
  const { identity } = usePaidForms();
  const [phone, setPhone] = useState(identity.phone ?? "");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [bi, setBi] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5">
      <header>
        <Kicker>{m.ff_verify()}</Kicker>
        <h1 className="mt-2 text-3xl font-bold">{m.id_title()}</h1>
        <p className="mt-1 text-muted-foreground">{m.ff_need_verify()}</p>
      </header>

      {identity.phoneVerifiedAt ? (
        <p className="flex items-center gap-2 rounded-lg bg-teal/10 px-4 py-3 text-sm">
          <Check className="size-4 text-teal-ink" /> {m.id_phone_ok({ v: identity.phone ?? "" })}
        </p>
      ) : (
        <section className="flex flex-col gap-3 rounded-xl border p-5">
          <Label htmlFor="phone">{m.id_phone()}</Label>
          <Input
            id="phone"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={m.id_phone_ph()}
          />
          {codeSent && (
            <>
              <Label htmlFor="code">{m.id_code()}</Label>
              <Input
                id="code"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              />
              <p className="text-xs text-muted-foreground">{m.id_code_demo()}</p>
            </>
          )}
          <Button
            className="w-fit rounded-full"
            onClick={() => {
              const parsed = AngolanMobile.safeParse(phone);
              if (!parsed.success) return setError(m.id_phone_invalid());
              if (!codeSent) {
                setError(null);
                return setCodeSent(true);
              }
              if (!/^\d{6}$/.test(code)) return setError(m.id_code_invalid());
              setError(null);
              verifyPhone(parsed.data);
            }}
          >
            {codeSent ? m.id_confirm() : m.id_send_code()}
          </Button>
        </section>
      )}

      {identity.biVerifiedAt ? (
        <p className="flex items-center gap-2 rounded-lg bg-teal/10 px-4 py-3 text-sm">
          <Check className="size-4 text-teal-ink" /> {m.id_bi_ok({ v: identity.biMasked ?? "" })}
        </p>
      ) : (
        <section className="flex flex-col gap-3 rounded-xl border p-5">
          <Label htmlFor="bi">{m.id_bi()}</Label>
          <Input
            id="bi"
            value={bi}
            onChange={(e) => setBi(e.target.value.toUpperCase())}
            placeholder={m.id_bi_ph()}
            maxLength={14}
          />
          <Button
            className="w-fit rounded-full"
            onClick={() => {
              const parsed = AngolanBI.safeParse(bi);
              if (!parsed.success) return setError(m.id_bi_invalid());
              setError(null);
              verifyBI(maskBI(parsed.data));
            }}
          >
            {m.id_confirm()}
          </Button>
        </section>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
