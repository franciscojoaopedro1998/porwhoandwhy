import { BrandMark } from "@pww/brand";
import { BRAND_NAME } from "@pww/shared";

/**
 * Marca compacta da landing: o símbolo "O Fio" + o wordmark "POR WHO? & WHY?".
 * O texto é decorativo para leitores de ecrã (o nome é anunciado uma só vez).
 */
export function Logo({
  className = "",
  size = "1.75em",
  tone = "default",
}: {
  className?: string;
  size?: number | string;
  tone?: "default" | "inverted" | "mono";
}) {
  return (
    <span
      role="img"
      aria-label={BRAND_NAME}
      className={`inline-flex items-center gap-[0.45em] font-heading font-extrabold tracking-tight ${
        tone === "inverted" ? "text-ink-foreground" : ""
      } ${className}`}
    >
      <span aria-hidden="true" className="inline-flex">
        <BrandMark size={size} tone={tone} />
      </span>
      <span aria-hidden="true">
        POR WHO<span className="text-teal">?</span> &amp; WHY<span className="text-teal">?</span>
      </span>
    </span>
  );
}
