import {
  FORM_MAX_PHOTOS,
  FORM_VOICE_MAX_SECONDS,
  FORM_VOICE_MIN_SECONDS,
  type FormAnswer,
  type FormQuestion,
  isVoiceAnswer,
  VOICE_TYPES,
  type VoiceAnswer,
} from "@pww/shared";
import { Camera, Check, Mic, Square, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Textarea } from "#/components/ui/textarea";
import { deleteMedia, saveMedia, shrinkPhoto, useMediaUrl } from "#/features/media";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

/** Campo de resposta para cada tipo de pergunta. Texto aceita voz; fotos ficam no IndexedDB. */
export function AnswerField({
  question,
  value,
  onChange,
}: {
  question: FormQuestion;
  value: FormAnswer | undefined;
  onChange: (value: FormAnswer) => void;
}) {
  const q = question;

  if (q.type === "short_text" || q.type === "long_text") {
    if (isVoiceAnswer(value)) {
      return (
        <VoiceAnswerView
          value={value}
          onDelete={() => {
            void deleteMedia(value.voice);
            onChange(null);
          }}
        />
      );
    }
    return (
      <div className="flex flex-col gap-3">
        {q.type === "short_text" ? (
          <Input
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={m.ff_answer_ph()}
            maxLength={300}
            aria-label={q.title}
          />
        ) : (
          <Textarea
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={m.ff_answer_ph()}
            maxLength={3000}
            rows={4}
            aria-label={q.title}
          />
        )}
        {VOICE_TYPES.includes(q.type) && (typeof value !== "string" || value.trim() === "") && (
          <>
            <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              {m.voice_or_type()}
            </p>
            <VoiceRecorder onDone={onChange} />
          </>
        )}
      </div>
    );
  }

  if (q.type === "number") {
    return (
      <Input
        type="number"
        inputMode="decimal"
        value={typeof value === "number" ? value : ""}
        onChange={(e) => {
          const n = e.target.valueAsNumber;
          onChange(Number.isFinite(n) ? n : null);
        }}
        placeholder={m.ff_number_ph()}
        aria-label={q.title}
        className="max-w-60 font-mono"
      />
    );
  }

  if (q.type === "yes_no") {
    return (
      <div className="grid max-w-sm grid-cols-2 gap-2">
        {[true, false].map((option) => (
          <ChoiceButton
            key={String(option)}
            label={option ? m.ff_yes() : m.ff_no()}
            active={value === option}
            onClick={() => onChange(option)}
            round
          />
        ))}
      </div>
    );
  }

  if (q.type === "single_choice" || q.type === "multi_choice") {
    const multi = q.type === "multi_choice";
    const selected = multi ? (Array.isArray(value) ? (value as string[]) : []) : [];
    return (
      <div className="flex flex-col gap-2">
        {q.options.map((option) => {
          const active = multi ? selected.includes(option) : value === option;
          return (
            <ChoiceButton
              key={option}
              label={option}
              active={active}
              round={!multi}
              onClick={() =>
                onChange(
                  multi
                    ? active
                      ? selected.filter((o) => o !== option)
                      : [...selected, option]
                    : option,
                )
              }
            />
          );
        })}
      </div>
    );
  }

  if (q.type === "photo") {
    return (
      <PhotoAnswer value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />
    );
  }
  return null;
}

function ChoiceButton({
  label,
  active,
  round,
  onClick,
}: {
  label: string;
  active: boolean;
  round?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-lg border px-4 text-left text-sm transition-colors",
        active ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40",
      )}
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center border",
          round ? "rounded-full" : "rounded-sm",
          active ? "border-teal bg-teal text-obsidian" : "border-muted-foreground",
        )}
      >
        {active && <Check className="size-3" strokeWidth={3} />}
      </span>
      {label}
    </button>
  );
}

// ── Voz ───────────────────────────────────────────────────────────────────

function VoiceRecorder({ onDone }: { onDone: (value: VoiceAnswer) => void }) {
  const [seconds, setSeconds] = useState(0);
  const [recording, setRecording] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const started = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const supported = typeof window !== "undefined" && "MediaRecorder" in window;

  const stopTracks = () => {
    for (const track of recorder.current?.stream.getTracks() ?? []) track.stop();
    if (timer.current) clearInterval(timer.current);
  };
  // Ao sair do ecrã: larga o microfone e pára o relógio.
  useEffect(
    () => () => {
      for (const track of recorder.current?.stream.getTracks() ?? []) track.stop();
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = async () => {
        stopTracks();
        setRecording(false);
        const length = Math.round((Date.now() - started.current) / 1000);
        if (length < FORM_VOICE_MIN_SECONDS) {
          toast(m.voice_too_short());
          return;
        }
        const ref = await saveMedia(new Blob(chunks, { type: rec.mimeType }));
        onDone({ voice: ref, seconds: Math.min(length, FORM_VOICE_MAX_SECONDS) });
      };
      recorder.current = rec;
      started.current = Date.now();
      setSeconds(0);
      rec.start();
      setRecording(true);
      timer.current = setInterval(() => {
        const s = Math.floor((Date.now() - started.current) / 1000);
        setSeconds(s);
        if (s >= FORM_VOICE_MAX_SECONDS) {
          toast(m.voice_max());
          rec.stop();
        }
      }, 250);
    } catch {
      toast.error(m.voice_permission());
    }
  };

  if (!supported) return <p className="text-xs text-muted-foreground">{m.voice_web()}</p>;

  return recording ? (
    <Button
      type="button"
      variant="destructive"
      className="min-h-11 w-fit rounded-full"
      onClick={() => recorder.current?.stop()}
    >
      <Square className="fill-current" /> {m.voice_stop()} · {m.voice_recording({ s: seconds })}
    </Button>
  ) : (
    <Button type="button" variant="outline" className="min-h-11 w-fit rounded-full" onClick={start}>
      <Mic /> {m.voice_record()}
    </Button>
  );
}

function VoiceAnswerView({ value, onDelete }: { value: VoiceAnswer; onDelete?: () => void }) {
  const url = useMediaUrl(value.voice);
  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-muted/40 p-3">
      <p className="flex items-center gap-2 text-sm font-medium">
        <Mic className="size-4 text-teal-ink" /> {m.voice_saved({ s: value.seconds })}
      </p>
      {/* biome-ignore lint/a11y/useMediaCaption: resposta falada de um membro; a transcrição vem depois */}
      {url && <audio controls src={url} className="h-10 w-full" />}
      {value.transcript ? (
        <p className="text-sm">{value.transcript}</p>
      ) : (
        <p className="text-xs text-muted-foreground">{m.voice_transcript_pending()}</p>
      )}
      {onDelete && (
        <Button type="button" variant="ghost" size="sm" className="w-fit" onClick={onDelete}>
          <Trash2 /> {m.voice_delete()}
        </Button>
      )}
    </div>
  );
}

// ── Fotos ─────────────────────────────────────────────────────────────────

function PhotoAnswer({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const room = FORM_MAX_PHOTOS - value.length;
      const refs = await Promise.all(
        [...files].slice(0, room).map(async (file) => saveMedia(await shrinkPhoto(file))),
      );
      onChange([...value, ...refs]);
    } catch {
      toast.error(m.photo_error());
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div className="flex flex-col gap-3">
      {value.length > 0 && (
        <PhotoStrip
          refs={value}
          onRemove={(ref) => {
            void deleteMedia(ref);
            onChange(value.filter((r) => r !== ref));
          }}
        />
      )}
      <div className="flex items-center gap-3">
        {value.length < FORM_MAX_PHOTOS && (
          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-full"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <Camera /> {m.photo_camera()}
          </Button>
        )}
        <span className="font-mono text-xs text-muted-foreground">
          {m.photo_count({ n: value.length, max: FORM_MAX_PHOTOS })}
        </span>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        hidden
        onChange={(e) => void add(e.target.files)}
      />
    </div>
  );
}

export function PhotoStrip({
  refs,
  onRemove,
}: {
  refs: string[];
  onRemove?: (ref: string) => void;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {refs.map((ref) => (
        <li key={ref} className="relative">
          <Photo refId={ref} />
          {onRemove && (
            <button
              type="button"
              aria-label={m.photo_remove()}
              onClick={() => onRemove(ref)}
              className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-foreground text-background"
            >
              <X className="size-3.5" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function Photo({ refId }: { refId: string }) {
  const url = useMediaUrl(refId);
  return url ? (
    <img src={url} alt="" className="size-24 rounded-lg border object-cover" />
  ) : (
    <span className="flex size-24 items-center justify-center rounded-lg border border-dashed font-heading text-2xl font-extrabold text-teal">
      ?
    </span>
  );
}

/** Mostra uma resposta já dada (revisão da empresa, resultados, correspondência enviada). */
export function AnswerView({
  question,
  value,
}: {
  question: FormQuestion;
  value: FormAnswer | undefined;
}) {
  if (value === undefined || value === null || (Array.isArray(value) && value.length === 0)) {
    return <p className="text-sm text-muted-foreground">—</p>;
  }
  if (isVoiceAnswer(value)) return <VoiceAnswerView value={value} />;
  if (question.type === "photo" && Array.isArray(value))
    return <PhotoStrip refs={value as string[]} />;
  if (typeof value === "boolean")
    return <p className="text-sm">{value ? m.ff_yes() : m.ff_no()}</p>;
  if (Array.isArray(value)) return <p className="text-sm">{value.join(" · ")}</p>;
  return <p className="whitespace-pre-wrap text-sm">{String(value)}</p>;
}
