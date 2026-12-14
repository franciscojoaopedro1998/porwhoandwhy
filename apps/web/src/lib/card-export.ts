import QRCode from "qrcode";
import type { Member } from "#/features/types";

/**
 * Exportação do cartão de membro: desenhado em canvas (não é captura de ecrã) — nítido, igual em claro/escuro,
 * com o QR real de verificação. Proporção ID-1 (85,6 × 53,98 mm), 1712 × 1080 px.
 */
const W = 1712;
const H = 1080;
const INK = "#101010";
const TEAL = "#00C7B7";

export type CardTexts = {
  network: string;
  active: string;
  role: string;
  refLabel: string;
  verified: string;
  since: string;
  scan: string;
};

const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

/** Escreve "POR WHO? & WHY?" com os "?" em teal. */
function drawWordmark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.font = `800 ${size}px Manrope, Inter, system-ui, sans-serif`;
  let cursor = x;
  for (const part of ["POR WHO", "?", " & WHY", "?"]) {
    ctx.fillStyle = part === "?" ? TEAL : "#ffffff";
    ctx.fillText(part, cursor, y);
    cursor += ctx.measureText(part).width;
  }
}

export async function renderCardPng(
  member: Member,
  verifyUrl: string,
  texts: CardTexts,
): Promise<Blob> {
  if (typeof document !== "undefined" && "fonts" in document) await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");

  // Fundo
  roundRect(ctx, 0, 0, W, H, 64);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.save();
  ctx.clip();

  // Linhas de "rede" (assinatura visual)
  ctx.strokeStyle = "rgba(255,255,255,0.07)";
  ctx.lineWidth = 3;
  for (const path of [
    [0, 860, 520, 520, 940, 730, 1380, 260, W, 390],
    [0, 340, 390, 170, 780, 430, 1300, 90],
  ]) {
    ctx.beginPath();
    ctx.moveTo(path[0] ?? 0, path[1] ?? 0);
    for (let i = 2; i < path.length; i += 2) ctx.lineTo(path[i] ?? 0, path[i + 1] ?? 0);
    ctx.stroke();
  }
  // "?" gigante discreto
  ctx.font = "800 900px Manrope, system-ui, sans-serif";
  ctx.fillStyle = "rgba(0,199,183,0.08)";
  ctx.fillText("?", W - 560, H + 120);
  ctx.restore();

  ctx.textBaseline = "alphabetic";
  // Marca
  drawWordmark(ctx, 96, 150, 58);
  ctx.font = "500 26px 'JetBrains Mono', ui-monospace, monospace";
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillText(texts.network.toUpperCase().split("").join(" "), 96, 200);

  // Estado activo
  ctx.font = "800 28px Inter, system-ui, sans-serif";
  const badge = texts.active.toUpperCase();
  const bw = ctx.measureText(badge).width + 96;
  roundRect(ctx, W - 96 - bw, 100, bw, 64, 32);
  ctx.fillStyle = TEAL;
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(W - 96 - bw + 36, 132, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(badge, W - 96 - bw + 60, 142);

  // Nome e papel
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 84px Manrope, Inter, system-ui, sans-serif";
  ctx.fillText(member.fullName, 96, 640, W - 600);
  ctx.font = "400 38px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillText(texts.role, 96, 700);

  // Referência
  ctx.font = "500 26px 'JetBrains Mono', ui-monospace, monospace";
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillText(texts.refLabel.toUpperCase(), 96, 800);
  ctx.font = "500 64px 'JetBrains Mono', ui-monospace, monospace";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(member.ref, 96, 880);
  ctx.font = "400 30px Inter, system-ui, sans-serif";
  ctx.fillStyle = TEAL;
  ctx.fillText("✓", 96, 950);
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillText(`${texts.verified} · ${texts.since}`, 136, 950);

  // QR de verificação (real)
  const qr = QRCode.create(verifyUrl, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const box = 330;
  const qx = W - 96 - box;
  const qy = H - 96 - box;
  roundRect(ctx, qx, qy, box, box, 24);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  const pad = 22;
  const cell = (box - pad * 2) / size;
  ctx.fillStyle = INK;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (qr.modules.get(r, c))
        ctx.fillRect(qx + pad + c * cell, qy + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }
  ctx.font = "400 22px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.textAlign = "right";
  ctx.fillText(texts.scan, W - 96, qy - 20);
  ctx.textAlign = "left";

  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG falhou"))), "image/png"),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

/** PDF com o tamanho real de um cartão (85,6 × 53,98 mm), pronto a imprimir. */
export async function cardPdf(png: Blob, title: string): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [85.6, 53.98] });
  doc.setProperties({ title, creator: "POR WHO? & WHY?" });
  doc.addImage(await blobToDataUrl(png), "PNG", 0, 0, 85.6, 53.98);
  return doc.output("blob");
}

export type ShareResult = "shared" | "shared-link" | "copied" | "cancelled";

/**
 * Partilha nativa com o PNG + texto + link (telemóvel). Sem suporte a ficheiros: partilha texto e link
 * e descarrega o PNG. Sem Web Share: copia texto e link e descarrega o PNG.
 */
export async function shareCard(
  png: Blob,
  filename: string,
  text: string,
  url: string,
): Promise<ShareResult> {
  const file = new File([png], filename, { type: "image/png" });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: filename, text: `${text}\n${url}`, url });
      return "shared";
    }
    if (navigator.share) {
      downloadBlob(png, filename);
      await navigator.share({ title: filename, text, url });
      return "shared-link";
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
  }
  downloadBlob(png, filename);
  await navigator.clipboard?.writeText(`${text}\n${url}`).catch(() => undefined);
  return "copied";
}
