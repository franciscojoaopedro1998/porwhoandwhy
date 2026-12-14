import { useEffect, useState } from "react";

/**
 * Fotos e áudios das respostas (modo demonstração): ficam no IndexedDB do browser, não no localStorage
 * (que só leva ~5 MB). Nas respostas guarda-se uma referência `idb:<id>`.
 * Com a API, isto passa a upload para o armazenamento de evidências (S3) e a referência a ser um URL.
 */
const DB = "pww-media";
const STORE = "blobs";
export const MEDIA_PREFIX = "idb:";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const request = work(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveMedia(blob: Blob): Promise<string> {
  const id = crypto.randomUUID();
  await run("readwrite", (store) => store.put(blob, id));
  return `${MEDIA_PREFIX}${id}`;
}

export async function deleteMedia(ref: string) {
  if (!ref.startsWith(MEDIA_PREFIX)) return;
  await run("readwrite", (store) => store.delete(ref.slice(MEDIA_PREFIX.length))).catch(() => {});
}

/** URL local para mostrar ou ouvir um ficheiro guardado (libertado ao desmontar). */
export function useMediaUrl(ref: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!ref) return;
    if (!ref.startsWith(MEDIA_PREFIX)) {
      setUrl(ref);
      return;
    }
    let objectUrl: string | null = null;
    let alive = true;
    run<Blob | undefined>("readonly", (store) => store.get(ref.slice(MEDIA_PREFIX.length)))
      .then((blob) => {
        if (!alive || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => setUrl(null));
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [ref]);
  return url;
}

/** Reduz a foto (lado maior 1600 px, JPEG) antes de guardar: chega para evidência e poupa dados. */
export async function shrinkPhoto(file: File, max = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", 0.82),
  );
}
