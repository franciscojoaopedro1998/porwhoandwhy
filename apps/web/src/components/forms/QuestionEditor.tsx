import { CHOICE_TYPES, FORM_MAX_OPTIONS, FormQuestion, type QuestionType } from "@pww/shared";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Camera,
  CircleDot,
  Hash,
  ListChecks,
  Plus,
  ToggleLeft,
  Trash2,
  Type,
  X,
} from "lucide-react";
import type { ComponentType } from "react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

export const TYPE_ICON: Record<QuestionType, ComponentType<{ className?: string }>> = {
  short_text: Type,
  long_text: AlignLeft,
  single_choice: CircleDot,
  multi_choice: ListChecks,
  number: Hash,
  yes_no: ToggleLeft,
  photo: Camera,
};

export const typeLabel = (type: QuestionType) =>
  ({
    short_text: m.qt_short_text,
    long_text: m.qt_long_text,
    single_choice: m.qt_single_choice,
    multi_choice: m.qt_multi_choice,
    number: m.qt_number,
    yes_no: m.qt_yes_no,
    photo: m.qt_photo,
  })[type]();

/** Ajusta as opções quando o tipo muda: escolhas precisam de pelo menos duas. */
export const withType = (question: FormQuestion, type: QuestionType): Partial<FormQuestion> => ({
  type,
  options: CHOICE_TYPES.includes(type)
    ? question.options.length >= 2
      ? question.options
      : ["", ""]
    : [],
});

/**
 * Uma pergunta (formulário) ou entrega (missão): título, tipo, opções e se é obrigatória.
 * Partilhado pelo construtor de formulários e pelo assistente de missões.
 */
export function QuestionEditor({
  index,
  total,
  value,
  invalid,
  placeholder = m.fb_question_ph(),
  onChange,
  onRemove,
  onMove,
}: {
  index: number;
  total: number;
  value: FormQuestion;
  invalid?: boolean;
  placeholder?: string;
  onChange: (change: Partial<FormQuestion>) => void;
  onRemove: () => void;
  onMove?: (direction: -1 | 1) => void;
}) {
  const choice = CHOICE_TYPES.includes(value.type);
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-4 sm:p-5",
        invalid ? "border-destructive" : "border-border",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-2 font-mono text-xs text-teal-ink">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Textarea
            value={value.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder={placeholder}
            maxLength={300}
            rows={2}
            aria-label={placeholder}
            className="min-h-0 resize-none text-base font-medium"
          />
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(TYPE_ICON) as QuestionType[]).map((type) => {
              const Icon = TYPE_ICON[type];
              const active = value.type === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange(withType(value, type))}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5" /> {typeLabel(type)}
                </button>
              );
            })}
          </div>

          {choice && (
            <div className="flex flex-col gap-2">
              {value.options.map((option, position) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: opções sem id; campos controlados
                <div key={`${value.id}-${position}`} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-3.5 shrink-0 border border-muted-foreground",
                      value.type === "single_choice" ? "rounded-full" : "rounded-sm",
                    )}
                  />
                  <Input
                    value={option}
                    onChange={(e) =>
                      onChange({
                        options: value.options.map((o, i) => (i === position ? e.target.value : o)),
                      })
                    }
                    placeholder={m.fb_option_ph({ n: position + 1 })}
                    aria-label={m.fb_option_ph({ n: position + 1 })}
                    maxLength={120}
                  />
                  {value.options.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={m.mc_remove()}
                      onClick={() =>
                        onChange({ options: value.options.filter((_, i) => i !== position) })
                      }
                    >
                      <X />
                    </Button>
                  )}
                </div>
              ))}
              {value.options.length < FORM_MAX_OPTIONS && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-fit"
                  onClick={() => onChange({ options: [...value.options, ""] })}
                >
                  <Plus /> {m.fb_add_option()}
                </Button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t pt-3">
            <div className="flex items-center gap-2 text-sm">
              <Switch
                id={`required-${value.id}`}
                checked={value.required}
                onCheckedChange={(required) => onChange({ required })}
              />
              <Label htmlFor={`required-${value.id}`}>{m.fb_required()}</Label>
            </div>
            <div className="flex items-center gap-1">
              {onMove && (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === 0}
                    aria-label={m.fb_move_up()}
                    onClick={() => onMove(-1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === total - 1}
                    aria-label={m.fb_move_down()}
                    onClick={() => onMove(1)}
                  >
                    <ArrowDown />
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={m.fb_delete()}
                onClick={onRemove}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Mesma validação que a API e a app (schema partilhado), com as opções já aparadas. */
export const isQuestionValid = (q: FormQuestion) =>
  FormQuestion.safeParse({ ...q, options: q.options.map((o) => o.trim()) }).success;

/** Limpa as opções antes de guardar para publicar. */
export const cleanQuestion = (q: FormQuestion): FormQuestion => ({
  ...q,
  title: q.title.trim(),
  options: q.options.map((o) => o.trim()),
});
