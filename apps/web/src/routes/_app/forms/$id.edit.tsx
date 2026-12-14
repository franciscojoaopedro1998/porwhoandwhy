import {
  FORM_AI_QUESTION_COUNTS,
  FORM_LONG_QUESTIONS,
  FORM_MAX_QUESTIONS,
  FORM_RECOMMENDED_QUESTIONS,
  type FormQuestion,
  forbiddenContent,
  type QuestionType,
} from "@pww/shared";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Kicker, Ref } from "#/components/app/primitives";
import {
  cleanQuestion,
  isQuestionValid,
  QuestionEditor,
  TYPE_ICON,
  typeLabel,
} from "#/components/forms/QuestionEditor";
import { Button } from "#/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "#/components/ui/dialog";
import { Input } from "#/components/ui/input";
import { Textarea } from "#/components/ui/textarea";
import { generateForm } from "#/features/form-ai";
import { newQuestion, removeFormDraft, saveFormDraft, usePaidForms } from "#/features/paid-forms";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";
import { getLocale } from "#/paraglide/runtime";

export const Route = createFileRoute("/_app/forms/$id/edit")({ component: FormBuilder });

type Draft = { title: string; description: string; questions: FormQuestion[] };

/** Construtor de formulários: escrever à mão ou pedir à IA, sempre com rascunho automático. */
function FormBuilder() {
  const { id: routeId } = Route.useParams();
  const navigate = useNavigate();
  const { getForm } = usePaidForms();
  const [formId, setFormId] = useState(routeId === "new" ? undefined : routeId);
  const existing = formId ? getForm(formId) : undefined;
  const [draft, setDraft] = useState<Draft>(() => ({
    title: existing?.title ?? "",
    description: existing?.description ?? "",
    questions: existing?.questions ?? [newQuestion("single_choice")],
  }));
  const [showErrors, setShowErrors] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const dirty = useRef(false);
  const hydrated = useRef(Boolean(existing) || routeId === "new");

  // No primeiro render no browser o store pode ainda não estar lido (SSR): hidrata uma vez.
  useEffect(() => {
    if (hydrated.current || !existing) return;
    hydrated.current = true;
    setDraft({
      title: existing.title,
      description: existing.description,
      questions: existing.questions,
    });
  }, [existing]);

  // Gravar sozinho meio segundo depois da última alteração.
  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(() => {
      const id = saveFormDraft(draft, formId);
      if (!formId) {
        setFormId(id);
        void navigate({ to: "/forms/$id/edit", params: { id }, replace: true });
      }
      setSavedAt(Date.now());
    }, 500);
    return () => clearTimeout(timer);
  }, [draft, formId, navigate]);

  if (existing && existing.status !== "draft") {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-muted-foreground">{m.forms_status_published()}</p>
        <Button asChild className="rounded-full">
          <Link to="/forms/$id/manage" params={{ id: existing.id }}>
            {m.fm_approved()} <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  }

  const update = (change: Partial<Draft>) => {
    dirty.current = true;
    setDraft((prev) => ({ ...prev, ...change }));
  };
  const setQuestion = (qid: string, change: Partial<FormQuestion>) =>
    update({ questions: draft.questions.map((q) => (q.id === qid ? { ...q, ...change } : q)) });
  const move = (index: number, direction: -1 | 1) => {
    const list = [...draft.questions];
    const target = index + direction;
    const [item] = list.splice(index, 1);
    if (!item || target < 0 || target > list.length) return;
    list.splice(target, 0, item);
    update({ questions: list });
  };

  const count = draft.questions.length;
  const titleOk = draft.title.trim().length >= 3;
  const allValid = count > 0 && draft.questions.every(isQuestionValid);
  const forbidden = forbiddenContent([
    draft.title,
    draft.description,
    ...draft.questions.flatMap((q) => [q.title, ...q.options]),
  ]);

  const toPublish = () => {
    setShowErrors(true);
    if (!titleOk || !allValid || forbidden) return;
    const id = saveFormDraft({ ...draft, questions: draft.questions.map(cleanQuestion) }, formId);
    dirty.current = false;
    void navigate({ to: "/forms/$id/publish", params: { id } });
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/forms">
            <ArrowLeft /> {m.forms_title()}
          </Link>
        </Button>
        <span className="font-mono text-[11px] text-muted-foreground">
          {existing && <Ref value={existing.code} />}
          {savedAt && ` · ${m.fb_saved()}`}
        </span>
      </div>

      <AiPanel
        hasContent={draft.title.trim() !== "" || draft.questions.some((q) => q.title.trim() !== "")}
        onGenerated={(generated) => {
          update(generated);
          toast(m.ai_review());
        }}
      />

      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:p-6">
        <Kicker>{m.forms_status_draft()}</Kicker>
        <Input
          value={draft.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder={m.fb_title_ph()}
          aria-label={m.fb_title()}
          maxLength={160}
          className={cn(
            "h-auto border-0 border-b px-0 py-2 font-heading text-2xl font-extrabold shadow-none focus-visible:ring-0 md:text-3xl",
            showErrors && !titleOk && "border-destructive",
          )}
        />
        <Textarea
          value={draft.description}
          onChange={(e) => update({ description: e.target.value })}
          placeholder={m.fb_description_ph()}
          aria-label={m.fb_description()}
          maxLength={1000}
          rows={2}
        />
      </section>

      <ol className="flex flex-col gap-3">
        {draft.questions.map((q, index) => (
          <li key={q.id}>
            <QuestionEditor
              index={index}
              total={count}
              value={q}
              invalid={showErrors && !isQuestionValid(q)}
              onChange={(change) => setQuestion(q.id, change)}
              onRemove={() =>
                update({ questions: draft.questions.filter((item) => item.id !== q.id) })
              }
              onMove={(direction) => move(index, direction)}
            />
          </li>
        ))}
      </ol>

      {count < FORM_MAX_QUESTIONS && (
        <div className="flex flex-wrap gap-2 rounded-xl border border-dashed p-4">
          <p className="w-full text-sm font-medium">{m.fb_add()}</p>
          {(Object.keys(TYPE_ICON) as QuestionType[]).map((type) => {
            const Icon = TYPE_ICON[type];
            return (
              <Button
                key={type}
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => update({ questions: [...draft.questions, newQuestion(type)] })}
              >
                <Plus /> <Icon className="size-3.5" /> {typeLabel(type)}
              </Button>
            );
          })}
        </div>
      )}

      {count > FORM_RECOMMENDED_QUESTIONS && (
        <p className="rounded-lg border-l-2 border-amber-500 bg-amber-500/8 px-4 py-2 text-sm">
          {m.fb_long_warning({ n: count })}
          {count > FORM_LONG_QUESTIONS && ` ${m.fb_long_min()}`}
        </p>
      )}
      {showErrors && (!titleOk || !allValid) && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {m.fb_fix()}
        </p>
      )}
      {showErrors && forbidden && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {m.fb_forbidden()}
        </p>
      )}

      <div className="sticky bottom-20 z-10 flex items-center justify-between gap-3 rounded-full border bg-background/95 p-2 pl-4 shadow-lg backdrop-blur lg:bottom-4">
        {formId ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              removeFormDraft(formId);
              void navigate({ to: "/forms" });
            }}
          >
            <Trash2 /> {m.mc_remove()}
          </Button>
        ) : (
          <span className="font-mono text-xs text-muted-foreground">
            {m.forms_questions({ n: count })}
          </span>
        )}
        <Button type="button" className="rounded-full" onClick={toPublish}>
          {m.fb_to_publish()} <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

function AiPanel({
  hasContent,
  onGenerated,
}: {
  hasContent: boolean;
  onGenerated: (draft: Draft) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [questions, setQuestions] = useState<number>(8);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Draft | null>(null);

  const run = async () => {
    if (prompt.trim().length < 10) {
      setError(m.ai_prompt_short());
      return;
    }
    setBusy(true);
    setError(null);
    const result = await generateForm(prompt.trim(), questions, getLocale());
    setBusy(false);
    if (!result.ok) {
      setError(
        result.reason === "offline"
          ? m.ai_offline()
          : result.reason === "unavailable"
            ? m.fai_unavailable()
            : m.ai_error({ msg: result.message ?? "—" }),
      );
      return;
    }
    const draft = {
      title: result.title,
      description: result.description,
      questions: result.questions,
    };
    if (hasContent) setPending(draft);
    else onGenerated(draft);
  };

  return (
    <section className="relative overflow-hidden rounded-2xl bg-obsidian p-5 text-white sm:p-6">
      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-teal" />
      <p className="flex items-center gap-2 font-heading text-lg font-bold">
        <Sparkles className="size-4 text-teal" /> {m.fai_title()}
      </p>
      <p className="mt-1 text-sm text-white/70">{m.ai_hint()}</p>
      <Textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        maxLength={1000}
        rows={3}
        aria-label={m.fai_title()}
        className="mt-4 border-white/20 bg-white/5 text-white placeholder:text-white/40"
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-white/60">{m.ai_count()}</span>
        {FORM_AI_QUESTION_COUNTS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setQuestions(n)}
            aria-pressed={questions === n}
            className={cn(
              "min-h-9 min-w-11 rounded-full border px-3 font-mono text-xs",
              questions === n
                ? "border-teal bg-teal text-obsidian"
                : "border-white/25 text-white/80",
            )}
          >
            {n}
          </button>
        ))}
        <Button
          type="button"
          onClick={run}
          disabled={busy}
          className="ml-auto rounded-full bg-teal text-obsidian hover:bg-teal/90"
        >
          {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {busy ? m.ai_generating() : m.ai_generate()}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-amber-300">
          {error}
        </p>
      )}

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{m.ai_replace_title()}</DialogTitle>
            <DialogDescription>{m.ai_replace_body()}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{m.fc_cancel()}</Button>
            </DialogClose>
            <Button
              onClick={() => {
                if (pending) onGenerated(pending);
                setPending(null);
              }}
            >
              {m.ai_replace()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
