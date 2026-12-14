import { BadgeCheck } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import type { Member } from "#/features/types";
import { roleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";
import { Logo } from "./primitives";

/** QR real que abre a página pública de verificação (/verify/<ref>). */
function VerificationQr({ value }: { value: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    QRCode.toString(value, {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#101010", light: "#ffffff" },
    }).then((markup) => alive && setSvg(markup));
    return () => {
      alive = false;
    };
  }, [value]);
  return (
    <div
      className="size-20 overflow-hidden rounded-md bg-white p-0.5 sm:size-24 [&>svg]:h-full [&>svg]:w-full"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG gerado localmente pela biblioteca qrcode
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}

/** Cartão digital de membro: inclinação 3D e brilho que segue o cursor. */
export function IdentityCard({ member, size = "lg" }: { member: Member; size?: "sm" | "lg" }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 18 };
  const rotateX = useSpring(useTransform(py, [0, 1], [10, -10]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-14, 14]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.14), transparent 45%)`;
  const verifyUrl =
    typeof window === "undefined"
      ? `/verify/${member.ref}`
      : `${window.location.origin}/verify/${member.ref}`;
  const year = new Date(member.since).getFullYear();

  return (
    <div className="[perspective:1200px]">
      <motion.div
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          px.set((event.clientX - rect.left) / rect.width);
          py.set((event.clientY - rect.top) / rect.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={`relative aspect-[1.586/1] w-full overflow-hidden rounded-[1.25rem] bg-ink text-ink-foreground shadow-[0_40px_80px_-40px_rgba(16,16,16,0.6)] ring-1 ring-white/5 ${
          size === "lg" ? "max-w-[520px] p-6 sm:p-8" : "max-w-[400px] p-5"
        }`}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: glare }}
        />
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-[0.07]"
          viewBox="0 0 400 252"
        >
          <path d="M0 200 L120 120 L220 170 L320 60 L400 90" fill="none" stroke="white" />
          <path d="M0 80 L90 40 L180 100 L300 20" fill="none" stroke="white" />
        </svg>
        <div className="relative flex h-full flex-col" style={{ transform: "translateZ(36px)" }}>
          <div className="flex items-start justify-between">
            <div>
              <Logo className="text-sm" />
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
                {m.card_network()}
              </p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-teal px-2.5 py-1 text-[10px] font-bold uppercase text-obsidian">
              <span className="size-1.5 rounded-full bg-obsidian" /> {m.card_active()}
            </span>
          </div>
          <div className="mt-auto flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p
                className={`truncate font-heading font-bold ${size === "lg" ? "text-2xl sm:text-3xl" : "text-xl"}`}
              >
                {member.fullName}
              </p>
              <p className="text-sm text-white/60">{roleLabel(member.role)} · Angola</p>
              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
                {m.card_ref()}
              </p>
              <p
                className={`font-mono tracking-wider ${size === "lg" ? "text-lg sm:text-xl" : "text-base"}`}
              >
                {member.ref}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-white/60">
                <BadgeCheck className="size-3.5 text-teal" /> {m.card_verified()} ·{" "}
                {m.card_since({ year: String(year) })}
              </p>
            </div>
            <VerificationQr value={verifyUrl} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
