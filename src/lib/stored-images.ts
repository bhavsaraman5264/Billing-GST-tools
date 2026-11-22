/**
 * Logos and signatures are stored once and referenced from every saved item that uses them, so
 * twenty drafts with the same logo don't hold twenty copies (browser storage is only ~5 MB).
 * Pure helpers; storage.ts does the reading and writing.
 *
 *   in memory: { logoDataUrl: "data:image/png;base64,iVBOR…" }
 *   on device: { logoDataUrl: "img:k3j9x2m1p0" }  and  image:k3j9x2m1p0 → "data:image/png;base64,iVBOR…"
 */

export const IMAGE_REF_PREFIX = "img:";

/** A resized logo or signature is well under 1 MB; anything this big is not ours. */
export const MAX_IMAGE_CHARS = 2_000_000;

const DATA_URL_RE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const ID_RE = /^[a-z0-9]+(?:-\d)?$/;
const REF_RE = /^img:[a-z0-9]+(?:-\d)?$/;
const REF_IN_JSON_RE = /"(img:[a-z0-9]+(?:-\d)?)"/g;

/** An image the site itself made (see islands/document/image.ts): PNG, JPEG or WebP data URL. */
export function isImageDataUrl(value: unknown): value is string {
  return typeof value === "string" && value.length <= MAX_IMAGE_CHARS && DATA_URL_RE.test(value);
}

export function isImageRef(value: unknown): value is string {
  return typeof value === "string" && REF_RE.test(value);
}

export function isImageId(value: string): boolean {
  return ID_RE.test(value);
}

/**
 * Short, stable name for an image's content: the same image always gets the same name, so it
 * is stored once. 53-bit cyrb53 hash in base 36 (storage.ts also compares the content, so a
 * clash can never mix up two images).
 */
export function imageId(dataUrl: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < dataUrl.length; i++) {
    const ch = dataUrl.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/**
 * Swaps the image data in `fields` for references. `store` saves one image and returns its
 * reference, or null when it could not be saved; then this returns null and nothing should be
 * written (never save an item whose image is missing).
 */
export function packImages<T extends object>(
  value: T,
  fields: readonly string[],
  store: (dataUrl: string) => string | null,
): T | null {
  let out: Record<string, unknown> | null = null;
  for (const field of fields) {
    const data = (value as Record<string, unknown>)[field];
    if (!isImageDataUrl(data)) continue;
    const ref = store(data);
    if (ref === null) return null;
    out ??= { ...(value as Record<string, unknown>) };
    out[field] = ref;
  }
  return (out ?? value) as T;
}

/** Puts the image data back in place of references. A reference whose image is gone is dropped. */
export function unpackImages(
  value: unknown,
  fields: readonly string[],
  lookup: (ref: string) => string | null,
): unknown {
  if (!value || typeof value !== "object") return value;
  let out: Record<string, unknown> | null = null;
  for (const field of fields) {
    const ref = (value as Record<string, unknown>)[field];
    if (!isImageRef(ref)) continue;
    out ??= { ...(value as Record<string, unknown>) };
    const data = lookup(ref);
    if (data === null) delete out[field];
    else out[field] = data;
  }
  return out ?? value;
}

/** True when an item still holds image data inline (saved before images were stored once). */
export function hasInlineImages(value: unknown, fields: readonly string[]): boolean {
  if (!value || typeof value !== "object") return false;
  return fields.some((field) => isImageDataUrl((value as Record<string, unknown>)[field]));
}

/**
 * Every image reference inside an item's stored JSON. Reading the raw text (not the fields)
 * errs on the safe side: an image is only ever deleted when no item mentions it at all.
 */
export function refsIn(rawJson: string): string[] {
  return Array.from(rawJson.matchAll(REF_IN_JSON_RE), (m) => m[1]!);
}
