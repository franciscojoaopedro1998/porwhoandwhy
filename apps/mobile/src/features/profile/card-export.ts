import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import type { RefObject } from "react";
import type { HostInstance } from "react-native";
import { captureRef } from "react-native-view-shot";

/**
 * Exportar o cartão de membro (PNG ou PDF). A captura é feita a uma cópia em modo de exportação:
 * sem o carimbo "Activo" e com a nota "não é documento oficial" (ADR 0012, regra 8).
 */

async function share(uri: string, mimeType: string, title: string) {
  if (!(await Sharing.isAvailableAsync())) throw new Error("sharing-unavailable");
  await Sharing.shareAsync(uri, {
    mimeType,
    dialogTitle: title,
    UTI: mimeType === "application/pdf" ? "com.adobe.pdf" : "public.png",
  });
}

export async function exportCardPng(ref: RefObject<HostInstance | null>, title: string) {
  const uri = await captureRef(ref, { format: "png", quality: 1, result: "tmpfile" });
  await share(uri, "image/png", title);
}

export async function exportCardPdf(
  ref: RefObject<HostInstance | null>,
  title: string,
  footer: string,
) {
  const base64 = await captureRef(ref, { format: "png", quality: 1, result: "base64" });
  const safeFooter = footer.replace(/[<>&]/g, "");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" />
<style>
  @page { size: A4; margin: 24mm; }
  body { font-family: -apple-system, Roboto, sans-serif; color: #101010; }
  .card { width: 85.6mm; height: auto; display: block; border-radius: 3mm; }
  p { font-size: 9pt; color: #6B7171; margin-top: 6mm; max-width: 120mm; line-height: 1.5; }
</style></head>
<body><img class="card" src="data:image/png;base64,${base64}" /><p>${safeFooter}</p></body></html>`;
  const { uri } = await Print.printToFileAsync({ html });
  await share(uri, "application/pdf", title);
}
