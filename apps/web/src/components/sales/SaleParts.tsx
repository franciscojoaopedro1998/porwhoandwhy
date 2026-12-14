import { motion } from "motion/react";
import { useId } from "react";
import { Logo } from "#/components/app/primitives";
import type { Order } from "#/features/sales";
import { shortCode } from "#/features/sales";
import { formatAOA, formatDate, formatDateTime } from "#/lib/format";
import { categoryLabel } from "#/lib/labels";
import type { PdfLabels } from "#/lib/report-pdf";
import { m } from "#/paraglide/messages";

/** Carimbo da plataforma (o mesmo desenho do PDF): anel com texto, "?" e data. */
export function Seal({
  date,
  size = 132,
  animate = true,
}: {
  date: string;
  size?: number;
  animate?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const ring = "POR WHO? & WHY? · PROOF OF DISCOVERY · ";
  return (
    <motion.svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={m.seal_aria({ date })}
      initial={animate ? { rotate: -25, scale: 0.6, opacity: 0 } : false}
      animate={{ rotate: -8, scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 180, damping: 14 }}
      className="text-teal-ink"
    >
      <defs>
        <path id={`ring-${id}`} d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="60" cy="60" r="53" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="60" cy="60" r="38" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <text
        fill="currentColor"
        fontSize="8.2"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="Inter, sans-serif"
      >
        <textPath href={`#ring-${id}`}>{ring.repeat(2).slice(0, 62)}</textPath>
      </text>
      <text
        x="60"
        y="66"
        textAnchor="middle"
        fill="currentColor"
        fontSize="34"
        fontWeight="800"
        fontFamily="Manrope, sans-serif"
      >
        ?
      </text>
      <text
        x="60"
        y="78"
        textAnchor="middle"
        fill="currentColor"
        fontSize="6.5"
        fontWeight="700"
        letterSpacing="1"
      >
        {m.pdf_seal_verified().toUpperCase()}
      </text>
      <text x="60" y="87" textAnchor="middle" fill="currentColor" fontSize="5.5">
        {date}
      </text>
    </motion.svg>
  );
}

/** Pré-visualização do e-mail que a plataforma envia ao comprador (o mesmo conteúdo do template da API). */
export function EmailPreview({ order, verifyUrl }: { order: Order; verifyUrl: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <dl className="grid gap-1 border-b bg-muted/50 px-5 py-4 text-xs">
        {[
          [m.email_from(), "POR WHO? & WHY? <entregas@porwhowhy.ao>"],
          [
            m.email_to(),
            `${order.buyer.organization ? `${order.buyer.organization} · ` : ""}${order.buyer.email}`,
          ],
          [m.email_subject(), m.email_subject_value({ ref: order.item.ref, order: order.id })],
          [m.email_sent(), formatDateTime(order.emailSentAt)],
        ].map(([k, v]) => (
          <div key={k} className="flex gap-3">
            <dt className="w-16 shrink-0 text-muted-foreground">{k}</dt>
            <dd className="truncate font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      {/* Corpo do e-mail: sempre claro, como num cliente de e-mail */}
      <div className="bg-[#F4F5F5] p-4 sm:p-6">
        <div className="mx-auto max-w-lg overflow-hidden rounded-xl bg-white text-[#101010] shadow-sm">
          <div className="bg-[#101010] px-6 py-5">
            <Logo className="text-base text-white" />
          </div>
          <div className="px-6 py-6 text-sm leading-relaxed">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00A396]">
              {m.email_kicker()}
            </p>
            <p className="mt-3 text-lg font-bold">
              {m.email_greeting({ name: order.buyer.name.split(" ")[0] ?? "" })}
            </p>
            <p className="mt-2 text-[#585e5e]">{m.email_body({ title: order.item.title })}</p>
            <table className="mt-5 w-full text-xs">
              <tbody>
                {[
                  [m.pdf_order(), order.id],
                  [m.pdf_reference(), order.item.ref],
                  [m.pdf_category(), categoryLabel(order.item.category)],
                  [m.pdf_seller(), `Member ID ${order.seller.memberRef}`],
                  [m.pdf_price(), formatAOA(order.price)],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-[#E4E6E6]">
                    <td className="py-2 text-[#6b7171]">{k}</td>
                    <td className="py-2 text-right font-medium">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <span className="mt-6 inline-block rounded-full bg-[#101010] px-5 py-2.5 text-xs font-semibold text-white">
              {m.email_cta()}
            </span>
            <div className="mt-6 rounded-lg bg-[#ECFAF8] p-3 text-xs">
              <p className="font-semibold text-[#00897D]">{m.pdf_authenticity()}</p>
              <p className="mt-1 font-mono text-sm font-bold">{shortCode(order.authenticity)}</p>
              <p className="mt-1 break-all text-[#6b7171]">{verifyUrl}</p>
            </div>
            <p className="mt-6 text-[#585e5e]">{m.email_review()}</p>
          </div>
          <div className="border-t border-[#E4E6E6] px-6 py-4 text-[10px] leading-relaxed text-[#858B8B]">
            {m.email_footer()}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Textos do PDF (traduzidos) — o relatório sai na língua do comprador. */
export const pdfLabels = (): PdfLabels => ({
  title: m.pdf_title(),
  subtitle: m.pdf_subtitle(),
  order: m.pdf_order(),
  date: m.pdf_date(),
  buyer: m.pdf_buyer(),
  seller: m.pdf_seller(),
  sellerNote: m.pdf_seller_note(),
  credibility: m.cred_title(),
  verifiedSales: m.profile_stat_sold(),
  reference: m.pdf_reference(),
  category: m.pdf_category(),
  region: m.key_region(),
  price: m.pdf_price(),
  vat: m.pdf_vat(),
  proof: m.detail_proof(),
  verifiedBy: m.pdf_verified_by(),
  authenticity: m.pdf_authenticity(),
  verifyAt: m.pdf_verify_at(),
  summary: m.detail_summary(),
  details: m.locked_details(),
  data: m.locked_data(),
  contacts: m.locked_contacts(),
  authorized: m.contact_authorized(),
  sources: m.locked_sources(),
  method: m.field_method(),
  evidence: m.locked_evidence(),
  evidenceCaption: m.pdf_evidence_caption(),
  custody: m.pdf_custody(),
  custodyRegistered: m.pdf_custody_registered(),
  custodyVerified: m.pdf_custody_verified(),
  custodySold: m.pdf_custody_sold(),
  custodyDelivered: m.pdf_custody_delivered(),
  license: m.pdf_license(),
  license1: m.pdf_license_1(),
  license2: m.pdf_license_2(),
  license3: m.pdf_license_3(),
  license4: m.pdf_license_4(),
  issued: m.pdf_issued(),
  licensedTo: m.pdf_licensed_to(),
  page: m.pdf_page(),
  sealVerified: m.pdf_seal_verified(),
  kindLabel: (k) => {
    const evidence: Record<string, () => string> = {
      photo: m.evidence_photo,
      video: m.evidence_video,
      document: m.evidence_document,
      audio: m.evidence_audio,
      note: m.evidence_note,
      link: m.evidence_link,
    };
    return evidence[k]?.() ?? categoryLabel(k as Parameters<typeof categoryLabel>[0]);
  },
  formatDate,
  formatPrice: formatAOA,
});
