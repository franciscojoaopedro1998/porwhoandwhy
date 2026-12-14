import { Camera, Check, FileText, MapPin, Mic, WifiOff } from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE } from "#/lib/motion";
import { m } from "#/paraglide/messages";
import { categoryLabel } from "./Marquee";

const screen = {
  initial: { opacity: 0, y: 24, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -24, filter: "blur(6px)" },
  transition: { duration: 0.55, ease: EASE },
};

function Typed({ text }: { text: string }) {
  return (
    <span>
      {text.split("").map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 + i * 0.035, duration: 0.01 }}
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

function CaptureScreen() {
  return (
    <motion.div {...screen} className="flex h-full flex-col gap-3">
      <p className="font-heading text-xl leading-tight font-bold">{m.phone_question()}</p>
      <div className="rounded-xl border p-3">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {m.phone_title_label()}
        </p>
        <p className="mt-1 text-sm font-medium">
          <Typed text={m.phone_title_value()} />
          <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-teal" />
        </p>
      </div>
      <div className="rounded-xl border p-3">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {m.phone_category_label()}
        </p>
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.2, type: "spring", stiffness: 300, damping: 18 }}
          className="mt-1.5 inline-block rounded-full bg-teal/15 px-2.5 py-1 text-xs font-medium text-teal-ink"
        >
          {categoryLabel("suppliers_producers")}
        </motion.span>
      </div>
      <div className="flex items-center gap-2 rounded-xl border p-3 text-sm">
        <MapPin className="size-4 text-teal-ink" />
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
          {m.phone_location_value()}
        </motion.span>
      </div>
      <div className="mt-auto">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.1, duration: 0.5, ease: EASE }}
          className="mb-2 flex items-center gap-1.5 text-[11px] text-muted-foreground"
        >
          <WifiOff className="size-3" /> {m.phone_offline()}
        </motion.p>
        <div className="flex min-h-11 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
          {m.phone_save()}
        </div>
      </div>
    </motion.div>
  );
}

function EnrichScreen() {
  const tiles = [
    { icon: Camera, label: "IMG_0412" },
    { icon: FileText, label: "PDF" },
    { icon: Mic, label: "00:42" },
  ];
  return (
    <motion.div {...screen} className="flex h-full flex-col gap-3">
      <p className="font-heading text-xl leading-tight font-bold">{m.phone_title_value()}</p>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {m.phone_evidence()}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {tiles.map(({ icon: Icon, label }, i) => (
          <motion.div
            key={label}
            initial={{ scale: 0.5, opacity: 0, rotate: -8 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ delay: 0.25 + i * 0.18, type: "spring", stiffness: 260, damping: 16 }}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg bg-muted"
          >
            <Icon className="size-5" />
            <span className="font-mono text-[9px] text-muted-foreground">{label}</span>
          </motion.div>
        ))}
      </div>
      <div className="flex min-h-10 items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">
        + {m.phone_add()}
      </div>
      <div className="rounded-xl border p-3">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {m.phone_sources()}
        </p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-1 text-sm"
        >
          {m.phone_sources_value()}
        </motion.p>
      </div>
    </motion.div>
  );
}

function ValidateScreen() {
  const steps = [
    m.status_draft(),
    m.status_registered(),
    m.status_under_review(),
    m.status_verified(),
  ];
  return (
    <motion.div {...screen} className="flex h-full flex-col gap-4">
      <div>
        <p className="font-mono text-[11px] text-muted-foreground">PWW-DISC-00128</p>
        <p className="font-heading text-xl leading-tight font-bold">{m.phone_title_value()}</p>
      </div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {m.phone_review()}
      </p>
      <ol className="relative flex flex-col gap-5 pl-7">
        <span className="absolute top-2 bottom-2 left-[9px] w-px bg-border" />
        <motion.span
          className="absolute top-2 left-[9px] w-px origin-top bg-teal"
          initial={{ height: 0 }}
          animate={{ height: "calc(100% - 1rem)" }}
          transition={{ duration: 2.2, ease: "linear", delay: 0.2 }}
        />
        {steps.map((step, i) => (
          <motion.li
            key={step}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 + i * 0.7 }}
            className="relative text-sm font-medium"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 + i * 0.7, type: "spring", stiffness: 400, damping: 15 }}
              className={`absolute top-0.5 -left-7 flex size-[19px] items-center justify-center rounded-full ${
                i === steps.length - 1
                  ? "bg-teal text-obsidian"
                  : "bg-primary text-primary-foreground"
              }`}
            >
              <Check className="size-3" />
            </motion.span>
            {step}
          </motion.li>
        ))}
      </ol>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.6 }}
        className="mt-auto rounded-xl bg-muted p-3 text-xs text-muted-foreground"
      >
        <span className="font-medium text-foreground">{m.proof_label()}.</span> {m.proof_note()}
      </motion.p>
    </motion.div>
  );
}

function Phone({ active }: { active: number }) {
  return (
    <div className="relative mx-auto w-[290px] sm:w-[310px]">
      <div className="relative h-[600px] rounded-[2.75rem] border-[10px] border-ink bg-background dark:ring-1 dark:ring-white/10 p-5 pt-10 shadow-[0_40px_80px_-40px_rgba(16,16,16,0.45)]">
        <div className="absolute top-2 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-ink" />
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-medium">{m.phone_new()}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px]">
            QUICK CAPTURE
          </span>
        </div>
        <div className="h-[calc(100%-2.5rem)]">
          <AnimatePresence mode="wait">
            {active === 0 && <CaptureScreen key="capture" />}
            {active === 1 && <EnrichScreen key="enrich" />}
            {active === 2 && <ValidateScreen key="validate" />}
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {m.phone_illustrative()}
      </p>
    </div>
  );
}

function Step({
  index,
  title,
  body,
  onActive,
  active,
}: {
  index: number;
  title: string;
  body: string;
  onActive: (i: number) => void;
  active: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  useEffect(() => {
    if (inView && window.matchMedia("(min-width: 1024px)").matches) onActive(index);
  }, [inView, index, onActive]);
  return (
    <div ref={ref} className="flex min-h-[40vh] items-center lg:min-h-[75vh]">
      <div
        className={`transition-opacity duration-500 ${active ? "opacity-100" : "lg:opacity-30"}`}
      >
        <span className="font-mono text-sm text-teal-ink">0{index + 1}</span>
        <h3 className="mt-2 font-heading text-5xl font-extrabold tracking-tight sm:text-7xl">
          {title}
        </h3>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}

/** Quick Capture: o telemóvel fica fixo e muda de ecrã conforme o passo em leitura. */
export function QuickCapture() {
  const [active, setActive] = useState(0);
  const phoneRef = useRef<HTMLDivElement>(null);
  const phoneInView = useInView(phoneRef, { amount: 0.4 });

  // Abaixo de lg o telemóvel não fica fixo: os ecrãs rodam sozinhos enquanto está visível.
  useEffect(() => {
    if (!phoneInView || window.matchMedia("(min-width: 1024px)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % 3), 4500);
    return () => clearInterval(id);
  }, [phoneInView]);
  const steps = [
    { t: m.capture_1_t(), d: m.capture_1_d() },
    { t: m.capture_2_t(), d: m.capture_2_d() },
    { t: m.capture_3_t(), d: m.capture_3_d() },
  ];
  return (
    <section id="capture" className="px-4 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          — {m.capture_label()}
        </p>
        <h2 className="mt-6 max-w-3xl text-4xl leading-[1.05] font-bold sm:text-6xl">
          {m.capture_title()}
        </h2>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">{m.capture_body()}</p>

        <div className="mt-16 grid gap-10 lg:grid-cols-2">
          <div
            ref={phoneRef}
            className="lg:sticky lg:top-[calc(50vh-320px)] lg:h-[680px] lg:self-start"
          >
            <Phone active={active} />
          </div>
          <div>
            {steps.map((step, i) => (
              <Step
                key={step.t}
                index={i}
                title={step.t}
                body={step.d}
                active={active === i}
                onActive={setActive}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
