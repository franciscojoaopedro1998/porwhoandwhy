/**
 * Evidências na web (pré-visualização): a imagem fica como data URI (sobrevive a recarregar) e o
 * `sha256` é calculado com Web Crypto. No nativo ver `evidence.ts`.
 */

export type StoredEvidence = {
  clientId: string;
  uri: string;
  sha256: string;
  capturedAt: string;
};

const toHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

const toDataUri = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export async function storeEvidence(sourceUri: string): Promise<StoredEvidence> {
  const blob = await (await fetch(sourceUri)).blob();
  const sha256 = toHex(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()));
  return {
    clientId: crypto.randomUUID(),
    uri: sourceUri.startsWith("data:") ? sourceUri : await toDataUri(blob),
    sha256,
    capturedAt: new Date().toISOString(),
  };
}

export function deleteEvidence(_uri: string) {
  // nada a apagar: a imagem vive dentro do registo
}
