import QRCode from "qrcode";
import type { FeedItem } from "#/features/feed-data";
import { type Order, sha256, shortCode } from "#/features/sales";

/**
 * Relatório institucional da venda (A4): certificado com carimbo e código de autenticidade, dados verificados,
 * evidências (com hash), contactos autorizados, cadeia de custódia e licença. Marca de água com o comprador em
 * todas as páginas (desencoraja fugas). Em produção é gerado e assinado no servidor; aqui, no browser (demo).
 */
export type PdfLabels = Record<
  | "title"
  | "subtitle"
  | "order"
  | "date"
  | "buyer"
  | "seller"
  | "sellerNote"
  | "credibility"
  | "verifiedSales"
  | "reference"
  | "category"
  | "region"
  | "price"
  | "vat"
  | "proof"
  | "verifiedBy"
  | "authenticity"
  | "verifyAt"
  | "summary"
  | "details"
  | "data"
  | "contacts"
  | "authorized"
  | "sources"
  | "method"
  | "evidence"
  | "evidenceCaption"
  | "custody"
  | "custodyRegistered"
  | "custodyVerified"
  | "custodySold"
  | "custodyDelivered"
  | "license"
  | "license1"
  | "license2"
  | "license3"
  | "license4"
  | "issued"
  | "licensedTo"
  | "page"
  | "sealVerified",
  string
> & {
  kindLabel: (kind: string) => string;
  formatDate: (iso: string) => string;
  formatPrice: (n: number) => string;
};

const INK: [number, number, number] = [16, 16, 16];
const TEAL: [number, number, number] = [0, 199, 183];
const MUTED: [number, number, number] = [110, 116, 116];
const PAGE_W = 210;
const PAGE_H = 297;
const M = 18;

/** A fonte base do PDF (Helvetica/WinAnsi) não tem alguns símbolos: substitui-os. */
const clean = (text: string) =>
  text
    .replace(/≈/g, "~")
    .replace(/[✓✔]/g, "")
    .replace(/→/g, "->")
    .replace(/[^ -ÿ–—‘’“”…€]/g, "");

/** Ilustração da evidência (mesma composição geométrica do ecrã), em PNG para o PDF. */
function evidenceArt(seed: string, w = 480, h = 320): string {
  let x = 2166136261;
  for (let i = 0; i < seed.length; i++) x = Math.imul(x ^ seed.charCodeAt(i), 16777619);
  const hsh = x >>> 0;
  const pick = (n: number, shift: number) => ((hsh >>> shift) % n) / n;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const sx = w / 100;
  const sy = h / 100;
  ctx.fillStyle = "#F4F5F5";
  ctx.fillRect(0, 0, w, h);
  const horizon = 55 + pick(30, 19) * 30;
  ctx.fillStyle = "rgba(16,16,16,0.06)";
  ctx.fillRect(0, horizon * sy, w, h);
  const cx = 20 + pick(60, 2) * 60;
  const cy = 25 + pick(50, 7) * 50;
  ctx.fillStyle = "rgba(0,199,183,0.75)";
  ctx.beginPath();
  ctx.ellipse(
    cx * sx,
    cy * sy,
    (14 + pick(20, 11) * 20) * sx,
    (14 + pick(20, 11) * 20) * sy,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.save();
  ctx.translate(cx * sx, horizon * sy);
  ctx.rotate(((Math.round(pick(90, 15) * 90) - 45) * Math.PI) / 180);
  ctx.fillStyle = "rgba(16,16,16,0.82)";
  ctx.fillRect(-18 * sx, -22 * sy, 36 * sx, 44 * sy);
  ctx.restore();
  return c.toDataURL("image/png");
}

type Doc = InstanceType<typeof import("jspdf").jsPDF>;

function drawSeal(doc: Doc, cx: number, cy: number, r: number, date: string, verified: string) {
  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.7);
  doc.circle(cx, cy, r);
  doc.setLineWidth(0.3);
  doc.circle(cx, cy, r - 1.4);
  doc.circle(cx, cy, r - 6.2);
  // Texto em anel
  const ring = "POR WHO? & WHY? · PROOF OF DISCOVERY · ".toUpperCase();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(r * 0.42);
  doc.setTextColor(...TEAL);
  const step = 360 / ring.length;
  for (let i = 0; i < ring.length; i++) {
    const theta = -90 + i * step;
    const rad = (theta * Math.PI) / 180;
    const rr = r - 4.6;
    doc.text(ring[i] ?? "", cx + rr * Math.cos(rad), cy + rr * Math.sin(rad), {
      angle: -(theta + 90),
    });
  }
  // Centro
  doc.setFontSize(r * 1.25);
  doc.text("?", cx, cy + r * 0.18, { align: "center" });
  doc.setFontSize(r * 0.3);
  doc.text(verified.toUpperCase(), cx, cy + r * 0.42, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.text(date, cx, cy + r * 0.6, { align: "center" });
}

function drawQr(doc: Doc, text: string, x: number, y: number, size: number) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const cell = size / n;
  doc.setFillColor(255, 255, 255);
  doc.rect(x - 1.5, y - 1.5, size + 3, size + 3, "F");
  doc.setFillColor(...INK);
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (qr.modules.get(r, c)) doc.rect(x + c * cell, y + r * cell, cell + 0.02, cell + 0.02, "F");
}

export async function buildReportPdf(
  order: Order,
  item: FeedItem,
  verifyUrl: string,
  L: PdfLabels,
): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setProperties({
    title: `${order.id} — ${item.title}`,
    creator: "POR WHO? & WHY?",
    subject: L.title,
  });
  const code = shortCode(order.authenticity);
  const date = L.formatDate(order.createdAt);
  const licensee = order.buyer.organization ?? order.buyer.name;

  const header = () => {
    doc.setFillColor(...INK);
    doc.rect(0, 0, PAGE_W, 20, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    let cursor = M;
    for (const part of ["POR WHO", "?", " & WHY", "?"]) {
      doc.setTextColor(...(part === "?" ? TEAL : ([255, 255, 255] as [number, number, number])));
      doc.text(part, cursor, 12.5);
      cursor += doc.getTextWidth(part);
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(180, 186, 186);
    doc.text(clean(L.title).toUpperCase(), PAGE_W - M, 9.5, { align: "right" });
    doc.text(`${order.id} · ${code}`, PAGE_W - M, 14, { align: "right" });
  };

  let y = 0;
  const newPage = () => {
    doc.addPage();
    header();
    y = 32;
  };
  const ensure = (h: number) => {
    if (y + h > PAGE_H - 26) newPage();
  };
  const heading = (text: string) => {
    ensure(14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...INK);
    doc.text(clean(text), M, y);
    doc.setDrawColor(...TEAL);
    doc.setLineWidth(0.6);
    doc.line(M, y + 2, M + 12, y + 2);
    y += 9;
  };
  const paragraph = (text: string, size = 10, color: [number, number, number] = INK) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(clean(text), PAGE_W - M * 2) as string[];
    for (const line of lines) {
      ensure(6);
      doc.text(line, M, y);
      y += size * 0.5;
    }
    y += 2;
  };

  // ── Página 1: certificado ─────────────────────────────────────────────────────────────────────
  header();
  y = 34;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...TEAL);
  doc.text(clean(L.subtitle).toUpperCase(), M, y);
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...INK);
  for (const line of doc.splitTextToSize(clean(item.title), PAGE_W - M * 2 - 48) as string[]) {
    doc.text(line, M, y);
    y += 8.5;
  }
  drawSeal(doc, PAGE_W - M - 20, 52, 20, date, L.sealVerified);

  y = Math.max(y, 80) + 4;
  const meta: [string, string][] = [
    [L.order, order.id],
    [L.date, date],
    [L.reference, item.ref],
    [L.category, L.kindLabel(item.category)],
    [L.region, item.region],
    [L.buyer, `${licensee} <${order.buyer.email}>`],
    [L.seller, `Member ID ${order.seller.memberRef}`],
    [
      L.price,
      `${L.formatPrice(order.price)} (${L.vat} ${L.formatPrice(Math.round(order.price - order.price / 1.14))})`,
    ],
  ];
  doc.setDrawColor(228, 230, 230);
  doc.setLineWidth(0.2);
  for (const [label, value] of meta) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(clean(label).toUpperCase(), M, y);
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(clean(value), M + 42, y);
    doc.line(M, y + 3, PAGE_W - M, y + 3);
    y += 9;
  }
  y += 2;
  paragraph(
    `${L.sellerNote} ${L.credibility}: ${order.seller.credibility ?? "-"}/100 · ${L.verifiedSales}: ${order.seller.verifiedSales}.`,
    8.5,
    MUTED,
  );

  if (item.proof) {
    y += 2;
    doc.setFillColor(236, 250, 248);
    const proofLines = doc.splitTextToSize(clean(item.proof.note), PAGE_W - M * 2 - 10) as string[];
    const boxH = 14 + proofLines.length * 4.6;
    doc.roundedRect(M, y, PAGE_W - M * 2, boxH, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(0, 140, 128);
    doc.text(clean(L.proof).toUpperCase(), M + 5, y + 7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...INK);
    doc.text(
      clean(`${L.verifiedBy} ${item.proof.by} · ${L.formatDate(item.proof.at)}`),
      M + 5,
      y + 12,
    );
    doc.setFontSize(9);
    proofLines.forEach((line, i) => {
      doc.text(line, M + 5, y + 17 + i * 4.6);
    });
    y += boxH + 8;
  }

  // Autenticidade
  const box = 30;
  ensure(box + 10);
  drawQr(doc, verifyUrl, M, y, box);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...INK);
  doc.text(clean(L.authenticity).toUpperCase(), M + box + 8, y + 5);
  doc.setFont("courier", "bold");
  doc.setFontSize(15);
  doc.text(code, M + box + 8, y + 13);
  doc.setFont("courier", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...MUTED);
  doc.text(`SHA-256 ${order.authenticity}`, M + box + 8, y + 19);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(clean(`${L.verifyAt} ${verifyUrl}`), M + box + 8, y + 25);
  y += box + 10;

  // ── Página 2: dados ───────────────────────────────────────────────────────────────────────────
  newPage();
  heading(L.summary);
  paragraph(item.teaser);
  if (item.locked) {
    heading(L.details);
    paragraph(item.locked.details);

    heading(L.data);
    for (const [label, value] of item.locked.data) {
      ensure(10);
      doc.setFillColor(244, 245, 245);
      doc.rect(M, y - 5, PAGE_W - M * 2, 8, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(...MUTED);
      doc.text(clean(label), M + 3, y);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...INK);
      doc.text(clean(value), PAGE_W - M - 3, y, { align: "right" });
      y += 9.5;
    }
    y += 3;

    heading(L.contacts);
    for (const c of item.locked.contacts) {
      ensure(14);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...INK);
      doc.text(clean(c.role), M, y);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...MUTED);
      doc.text(clean(c.channel), M, y + 5);
      doc.setDrawColor(...TEAL);
      doc.setTextColor(0, 140, 128);
      doc.setFontSize(7);
      const stamp = clean(L.authorized).toUpperCase();
      const w = doc.getTextWidth(stamp) + 6;
      doc.roundedRect(PAGE_W - M - w, y - 4, w, 6.5, 1.5, 1.5);
      doc.text(stamp, PAGE_W - M - w / 2, y + 0.6, { align: "center" });
      y += 12;
    }

    heading(L.sources);
    for (const s of item.locked.sources) paragraph(`- ${s}`, 9.5);
    paragraph(`${L.method}: ${item.locked.method}`, 9.5, MUTED);
  }

  // ── Evidências ────────────────────────────────────────────────────────────────────────────────
  if (item.evidence.length) {
    newPage();
    heading(`${L.evidence} (${item.evidence.length})`);
    const colW = (PAGE_W - M * 2 - 8) / 2;
    const imgH = colW * 0.66;
    for (let i = 0; i < item.evidence.length; i++) {
      const e = item.evidence[i];
      if (!e) continue;
      const col = i % 2;
      if (col === 0) ensure(imgH + 18);
      const x = M + col * (colW + 8);
      doc.addImage(evidenceArt(e.id), "PNG", x, y, colW, imgH);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...INK);
      doc.text(`E${i + 1} · ${clean(L.kindLabel(e.kind))}`, x, y + imgH + 5);
      doc.setFont("courier", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...MUTED);
      const eh = await sha256(order.authenticity + e.id);
      doc.text(`${clean(L.evidenceCaption)} ${eh.slice(0, 32)}`, x, y + imgH + 9.5);
      if (col === 1 || i === item.evidence.length - 1) y += imgH + 16;
    }
  }

  // ── Cadeia de custódia + licença ──────────────────────────────────────────────────────────────
  newPage();
  heading(L.custody);
  const custody: [string, string][] = [
    [L.custodyRegistered, L.formatDate(item.createdAt)],
    ...(item.proof
      ? ([[`${L.custodyVerified} — ${item.proof.by}`, L.formatDate(item.proof.at)]] as [
          string,
          string,
        ][])
      : []),
    [`${L.custodySold} — ${order.id}`, date],
    [`${L.custodyDelivered} — ${order.buyer.email}`, L.formatDate(order.emailSentAt)],
  ];
  custody.forEach(([label, when], i) => {
    ensure(10);
    doc.setFillColor(...(i === custody.length - 1 ? TEAL : INK));
    doc.circle(M + 2, y - 1.3, 1.6, "F");
    if (i < custody.length - 1) {
      doc.setDrawColor(210, 214, 214);
      doc.line(M + 2, y + 0.8, M + 2, y + 8);
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...INK);
    doc.text(clean(label), M + 7, y);
    doc.setTextColor(...MUTED);
    doc.text(when, PAGE_W - M, y, { align: "right" });
    y += 9;
  });
  y += 4;
  heading(L.license);
  for (const line of [L.license1, L.license2, L.license3, L.license4]) paragraph(`- ${line}`, 9.5);
  y += 6;
  ensure(40);
  drawSeal(doc, M + 18, y + 16, 16, date, L.sealVerified);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  const issued = doc.splitTextToSize(clean(L.issued), PAGE_W - M * 2 - 44) as string[];
  issued.forEach((line, i) => {
    doc.text(line, M + 42, y + 10 + i * 4.4);
  });

  // ── Rodapé, marca de água e numeração em todas as páginas ─────────────────────────────────────
  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    // Marca de água com o licenciado (desencoraja a redistribuição)
    const GState = (doc as unknown as { GState: new (o: { opacity: number }) => unknown }).GState;
    const setGState = (doc as unknown as { setGState: (g: unknown) => void }).setGState.bind(doc);
    setGState(new GState({ opacity: 0.05 }));
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);
    doc.setTextColor(...INK);
    doc.text(clean(`${L.licensedTo} ${licensee}`), PAGE_W / 2, PAGE_H / 2 + 20, {
      angle: 35,
      align: "center",
    });
    setGState(new GState({ opacity: 1 }));

    doc.setDrawColor(228, 230, 230);
    doc.line(M, PAGE_H - 16, PAGE_W - M, PAGE_H - 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(clean(`${order.id} · ${code} · ${L.verifyAt} ${verifyUrl}`), M, PAGE_H - 10);
    doc.text(`${L.page} ${p}/${total}`, PAGE_W - M, PAGE_H - 10, { align: "right" });
  }

  return doc.output("blob");
}
