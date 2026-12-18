import { env } from "cloudflare:workers";

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

const TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Dosyanın ilk baytlarına bakarak gerçek türünü bulur (uzantıya güvenmeyiz). */
function sniff(bytes: Uint8Array) {
  const h = (n: number) => bytes.slice(0, n);
  if (h(4).every((b, i) => b === [0x25, 0x50, 0x44, 0x46][i])) return "application/pdf";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (h(8).every((b, i) => b === [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a][i])) return "image/png";
  if (String.fromCharCode(...h(4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export type UploadResult = { ok: true; key: string; type: string } | { ok: false; error: string };

/**
 * Dosyayı R2'ye yükler. `prefix` erişim kuralını belirler:
 * "public/" altındakiler herkese açık (logo, galeri), "private/" altındakiler yalnızca sahibine ve yöneticiye.
 */
export async function uploadFile(file: FormDataEntryValue | null, prefix: string, opts: { imagesOnly?: boolean } = {}): Promise<UploadResult> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Bir dosya seç." };
  if (file.size > MAX_FILE_BYTES) return { ok: false, error: "Dosya en fazla 5 MB olabilir." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type || (opts.imagesOnly && type === "application/pdf")) {
    return { ok: false, error: opts.imagesOnly ? "Yalnızca JPG, PNG ya da WEBP resim yükleyebilirsin." : "Yalnızca PDF, JPG, PNG ya da WEBP dosyası yükleyebilirsin." };
  }
  const key = `${prefix}${crypto.randomUUID()}.${TYPES[type]}`;
  await env.FILES.put(key, bytes, { httpMetadata: { contentType: type } });
  return { ok: true, key, type };
}

export async function deleteFile(key: string | null | undefined) {
  if (key) await env.FILES.delete(key);
}

export async function getFile(key: string) {
  return env.FILES.get(key);
}

export function fileUrl(key: string | null | undefined) {
  return key ? `/dosya/${key}` : null;
}
