import * as Crypto from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";

/**
 * Evidências no nativo: a foto escolhida vive na cache (o sistema pode apagá-la), por isso é copiada
 * para a pasta de documentos da app e o `sha256` é calculado sobre o ficheiro guardado
 * (regra do bairro 6). Funciona sem rede.
 */

export type StoredEvidence = {
  clientId: string;
  uri: string;
  sha256: string;
  capturedAt: string;
};

function evidenceDir() {
  const dir = new Directory(Paths.document, "evidence");
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

export async function storeEvidence(sourceUri: string): Promise<StoredEvidence> {
  const clientId = Crypto.randomUUID();
  // URIs content:// do Android podem não ter extensão: nesse caso fica .jpg
  const match = /\.([a-z0-9]{2,5})$/i.exec(sourceUri.split("?")[0] ?? "");
  const extension = match?.[1]?.toLowerCase() ?? "jpg";
  const target = new File(evidenceDir(), `${clientId}.${extension}`);
  await new File(sourceUri).copy(target);
  const sha256 = (await target.digest("SHA-256")).toLowerCase();
  return { clientId, uri: target.uri, sha256, capturedAt: new Date().toISOString() };
}

export function deleteEvidence(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // já não existe: nada a fazer
  }
}
