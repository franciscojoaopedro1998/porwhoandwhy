import { DISCOVERY_CATEGORIES, type DiscoveryCategory, type EvidenceKind } from "@pww/shared";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Film,
  ImageIcon,
  Loader2,
  LocateFixed,
  Mic,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Kicker } from "#/components/app/primitives";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { Textarea } from "#/components/ui/textarea";
import { ApiError } from "#/features/api";
import { useCaptureDiscovery, useSubmitDiscovery } from "#/features/queries";
import type { CaptureInput } from "#/features/types";
import { formatBytes } from "#/lib/format";
import { categoryLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/discoveries/new")({ component: QuickCapture });

const EASE = [0.22, 1, 0.36, 1] as const;

type Attachment = { id: string; file: File; kind: EvidenceKind; preview?: string };

const kindOf = (file: File): EvidenceKind =>
  file.type.startsWith("image/")
    ? "photo"
    : file.type.startsWith("video/")
      ? "video"
      : file.type.startsWith("audio/")
        ? "audio"
        : "document";

const KIND_ICON = {
  photo: ImageIcon,
  video: Film,
  audio: Mic,
  document: FileText,
  note: FileText,
  link: FileText,
};

function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function QuickCapture() {
  const navigate = useNavigate();
  const capture = useCaptureDiscovery();
  const submit = useSubmitDiscovery();
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  // Gerado no momento da captura: reenviar o mesmo rascunho não cria duplicados (idempotência).
  const [clientId] = useState(() => crypto.randomUUID());

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DiscoveryCategory | "">("");
  const [summary, setSummary] = useState("");
  const [location, setLocation] = useState("");
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [observedAt, setObservedAt] = useState("");
  const [sources, setSources] = useState("");
  const [method, setMethod] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);

  // Liberta as pré-visualizações só ao sair do ecrã (as que ainda estão em uso não podem ser revogadas).
  const filesRef = useRef(files);
  filesRef.current = files;
  useEffect(
    () => () => {
      for (const f of filesRef.current) if (f.preview) URL.revokeObjectURL(f.preview);
    },
    [],
  );
  const removeFile = (attachment: Attachment) => {
    if (attachment.preview) URL.revokeObjectURL(attachment.preview);
    setFiles((prev) => prev.filter((x) => x.id !== attachment.id));
  };

  const titleValid = title.trim().length >= 3;
  const missing = [!category && m.field_category(), !summary.trim() && m.field_summary()].filter(
    Boolean,
  ) as string[];
  const busy = capture.isPending || submit.isPending;

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...list].map((file) => ({
      id: crypto.randomUUID(),
      file,
      kind: kindOf(file),
      preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
    }));
    setFiles((prev) => [...prev, ...next]);
  };

  const locate = () => {
    if (!navigator.geolocation) return toast.error(m.gps_error());
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        setCoords({ latitude: c.latitude, longitude: c.longitude });
        if (!location) setLocation(`${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)}`);
        setLocating(false);
      },
      () => {
        toast.error(m.gps_error());
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const payload = (): CaptureInput => ({
    clientId,
    title: title.trim(),
    category: category || undefined,
    summary: summary.trim() || undefined,
    location: location.trim() ? { label: location.trim(), ...(coords ?? {}) } : undefined,
    observedAt: observedAt ? new Date(`${observedAt}T12:00:00`).toISOString() : undefined,
    sources: sources
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    collectionMethod: method.trim() || undefined,
    evidence: files.map((f) => ({ name: f.file.name, kind: f.kind, sizeBytes: f.file.size })),
  });

  const saveDraft = async () => {
    setTouched(true);
    if (!titleValid) return setStep(0);
    const draft = await capture.mutateAsync(payload());
    toast.success(m.saved_draft_toast());
    void navigate({ to: "/discoveries/$id", params: { id: draft.id } });
  };

  const register = async () => {
    setTouched(true);
    if (!titleValid || missing.length) return setStep(titleValid ? 2 : 0);
    try {
      const draft = await capture.mutateAsync(payload());
      const registered = await submit.mutateAsync(draft.id);
      toast.success(m.registered_toast({ ref: registered.ref ?? "" }));
      void navigate({ to: "/discoveries/$id", params: { id: registered.id } });
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : String(error));
    }
  };

  const steps = [m.step_capture(), m.step_enrich(), m.step_review()];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <Kicker>{m.new_kicker()}</Kicker>
        <h1 className="mt-2 text-3xl font-bold sm:text-5xl">{m.new_question()}</h1>
        <p className="mt-2 text-muted-foreground">{m.new_intro()}</p>
      </header>

      {/* Passos */}
      <ol className="grid grid-cols-3 gap-2">
        {steps.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              disabled={i > 0 && !titleValid}
              onClick={() => setStep(i)}
              className="group flex w-full flex-col gap-2 text-left disabled:cursor-not-allowed"
            >
              <span className="relative h-1 overflow-hidden rounded-full bg-muted">
                {i <= step && (
                  <motion.span
                    layoutId={i === step ? "step-bar" : undefined}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className={`absolute inset-0 origin-left ${i === step ? "bg-teal" : "bg-foreground"}`}
                  />
                )}
              </span>
              <span
                className={`text-sm ${i === step ? "font-medium text-foreground" : "text-muted-foreground"}`}
              >
                <span className="mr-1.5 font-mono text-xs">0{i + 1}</span>
                {label}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (step < 2) {
            setTouched(true);
            if (titleValid) setStep(step + 1);
          } else void register();
        }}
        className="rounded-2xl border bg-card p-5 sm:p-8"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="flex flex-col gap-6"
          >
            {step === 0 && (
              <>
                <Field label={m.field_title()} hint={m.required()} htmlFor={`${id}-title`}>
                  <Input
                    id={`${id}-title`}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={m.field_title_ph()}
                    className="h-12 text-base"
                    autoFocus
                    aria-invalid={touched && !titleValid}
                  />
                  {touched && !titleValid && (
                    <p className="text-xs text-destructive">{m.title_too_short()}</p>
                  )}
                </Field>
                <Field label={m.field_category()} htmlFor={`${id}-category`}>
                  <Select
                    value={category}
                    onValueChange={(v) => setCategory(v as DiscoveryCategory)}
                  >
                    <SelectTrigger id={`${id}-category`} className="h-12 w-full text-base">
                      <SelectValue placeholder={m.field_category_ph()} />
                    </SelectTrigger>
                    <SelectContent>
                      {DISCOVERY_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {categoryLabel(c)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label={m.field_summary()} htmlFor={`${id}-summary`}>
                  <Textarea
                    id={`${id}-summary`}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder={m.field_summary_ph()}
                    rows={3}
                    maxLength={1000}
                    className="text-base"
                  />
                </Field>
                <Field label={m.field_location()} hint={m.optional()} htmlFor={`${id}-location`}>
                  <div className="flex gap-2">
                    <Input
                      id={`${id}-location`}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder={m.field_location_ph()}
                      className="h-12 text-base"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12 shrink-0"
                      onClick={locate}
                      disabled={locating}
                    >
                      {locating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
                      <span className="hidden sm:inline">
                        {locating ? m.gps_locating() : m.use_gps()}
                      </span>
                    </Button>
                  </div>
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <Field label={m.field_evidence()} hint={m.optional()} htmlFor={`${id}-files`}>
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      addFiles(e.dataTransfer.files);
                    }}
                    className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                      dragging ? "border-teal bg-teal/5" : "hover:border-foreground/25"
                    }`}
                  >
                    <Upload className="size-6 text-muted-foreground" />
                    <span className="text-sm font-medium">{m.evidence_drop()}</span>
                    <span className="text-xs text-muted-foreground">{m.field_evidence_hint()}</span>
                  </button>
                  <input
                    id={`${id}-files`}
                    ref={fileInput}
                    type="file"
                    multiple
                    accept="image/*,video/*,audio/*,application/pdf"
                    className="sr-only"
                    onChange={(e) => addFiles(e.target.files)}
                  />
                  {files.length > 0 && (
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <AnimatePresence>
                        {files.map((f) => {
                          const Icon = KIND_ICON[f.kind];
                          return (
                            <motion.li
                              key={f.id}
                              layout
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              className="group relative overflow-hidden rounded-lg border bg-muted"
                            >
                              {f.preview ? (
                                <img
                                  src={f.preview}
                                  alt=""
                                  className="aspect-square w-full object-cover"
                                />
                              ) : (
                                <div className="flex aspect-square items-center justify-center">
                                  <Icon className="size-7 text-muted-foreground" />
                                </div>
                              )}
                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6 text-[10px] text-white">
                                <p className="truncate">{f.file.name}</p>
                                <p className="opacity-70">{formatBytes(f.file.size)}</p>
                              </div>
                              <button
                                type="button"
                                aria-label={m.evidence_remove({ name: f.file.name })}
                                onClick={() => removeFile(f)}
                                className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                              >
                                <X className="size-3.5" />
                              </button>
                            </motion.li>
                          );
                        })}
                      </AnimatePresence>
                    </ul>
                  )}
                </Field>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label={m.field_observed()} hint={m.optional()} htmlFor={`${id}-observed`}>
                    <Input
                      id={`${id}-observed`}
                      type="date"
                      value={observedAt}
                      onChange={(e) => setObservedAt(e.target.value)}
                      className="h-12"
                    />
                  </Field>
                  <Field label={m.field_method()} hint={m.optional()} htmlFor={`${id}-method`}>
                    <Input
                      id={`${id}-method`}
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      placeholder={m.field_method_ph()}
                      className="h-12"
                    />
                  </Field>
                </div>
                <Field label={m.field_sources()} hint={m.optional()} htmlFor={`${id}-sources`}>
                  <Textarea
                    id={`${id}-sources`}
                    value={sources}
                    onChange={(e) => setSources(e.target.value)}
                    placeholder={m.field_sources_ph()}
                    rows={3}
                  />
                </Field>
              </>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-2xl font-bold">{m.review_title()}</h2>
                  <p className="mt-2 text-muted-foreground">{m.review_body()}</p>
                </div>
                <dl className="divide-y rounded-xl border">
                  {[
                    [m.field_title(), title.trim()],
                    [m.field_category(), category ? categoryLabel(category) : ""],
                    [m.field_summary(), summary.trim()],
                    [m.field_location(), location.trim()],
                    [m.field_evidence(), files.length ? String(files.length) : ""],
                    [m.field_method(), method.trim()],
                  ].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[9rem_1fr] gap-4 px-4 py-3 text-sm">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className={value ? "" : "text-muted-foreground/60"}>{value || "—"}</dd>
                    </div>
                  ))}
                </dl>
                {missing.length > 0 && (
                  <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
                    {m.review_missing({ fields: missing.join(", ") })}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <WifiOff className="size-3.5" /> {m.offline_hint()}
          </p>
          <div className="flex flex-wrap gap-2">
            {step > 0 && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(step - 1)}
                disabled={busy}
              >
                <ArrowLeft /> {m.back()}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={saveDraft}
              disabled={busy}
            >
              {capture.isPending && !submit.isPending ? <Loader2 className="animate-spin" /> : null}
              {m.save_draft()}
            </Button>
            <Button type="submit" className="min-w-36 rounded-full" disabled={busy}>
              {busy ? (
                <Loader2 className="animate-spin" />
              ) : step < 2 ? (
                <>
                  {m.continue()} <ArrowRight />
                </>
              ) : (
                <>
                  <Check /> {m.register()}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
