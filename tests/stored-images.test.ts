import { describe, expect, it } from "vitest";
import {
  hasInlineImages,
  imageId,
  isImageDataUrl,
  isImageRef,
  packImages,
  refsIn,
  unpackImages,
} from "../src/lib/stored-images";

const PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==";
const JPG =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////w==";

describe("image data and references", () => {
  it("accepts only PNG / JPEG / WebP data URLs the site makes", () => {
    expect(isImageDataUrl(PNG)).toBe(true);
    expect(isImageDataUrl(JPG)).toBe(true);
    expect(isImageDataUrl("data:image/webp;base64,UklGRg==")).toBe(true);
    expect(isImageDataUrl("data:image/svg+xml;base64,PHN2Zz4=")).toBe(false); // SVG can carry script
    expect(isImageDataUrl("data:text/html;base64,PGI+")).toBe(false);
    expect(isImageDataUrl("img:abc")).toBe(false);
    expect(isImageDataUrl(42)).toBe(false);
    expect(isImageDataUrl(`data:image/png;base64,${"A".repeat(2_000_001)}`)).toBe(false);
  });

  it("recognises references", () => {
    expect(isImageRef("img:k3j9x2m1p0")).toBe(true);
    expect(isImageRef("img:k3j9x2m1p0-2")).toBe(true);
    expect(isImageRef("img:")).toBe(false);
    expect(isImageRef("img:ABC")).toBe(false);
    expect(isImageRef(PNG)).toBe(false);
  });

  it("same image → same id, different image → different id", () => {
    expect(imageId(PNG)).toBe(imageId(`${PNG}`));
    expect(imageId(PNG)).not.toBe(imageId(JPG));
    expect(imageId(PNG)).toMatch(/^[a-z0-9]+$/);
  });
});

describe("packImages / unpackImages", () => {
  const fields = ["logoDataUrl", "signatureDataUrl"] as const;
  const store = new Map<string, string>();
  const save = (data: string) => {
    const ref = `img:${imageId(data)}`;
    store.set(ref, data);
    return ref;
  };
  const lookup = (ref: string) => store.get(ref) ?? null;

  it("replaces image data with references and back, leaving other fields alone", () => {
    const item = { name: "Sharma Traders", logoDataUrl: PNG, signatureDataUrl: JPG };
    const packed = packImages(item, fields, save)!;
    expect(packed.name).toBe("Sharma Traders");
    expect(isImageRef(packed.logoDataUrl)).toBe(true);
    expect(isImageRef(packed.signatureDataUrl)).toBe(true);
    expect(item.logoDataUrl).toBe(PNG); // the original is not changed
    expect(unpackImages(packed, fields, lookup)).toEqual(item);
  });

  it("returns the same object when there is nothing to pack or unpack", () => {
    const item = { name: "x" };
    expect(packImages(item, fields, save)).toBe(item);
    expect(unpackImages(item, fields, lookup)).toBe(item);
    expect(unpackImages(null, fields, lookup)).toBeNull();
  });

  it("fails as a whole when an image can't be saved (never saves half an item)", () => {
    expect(packImages({ logoDataUrl: PNG }, fields, () => null)).toBeNull();
  });

  it("drops a reference whose image is gone instead of failing", () => {
    expect(unpackImages({ name: "x", logoDataUrl: "img:missing" }, fields, lookup)).toEqual({
      name: "x",
    });
  });

  it("finds inline images and references", () => {
    expect(hasInlineImages({ logoDataUrl: PNG }, fields)).toBe(true);
    expect(hasInlineImages({ logoDataUrl: "img:abc" }, fields)).toBe(false);
    expect(hasInlineImages("text", fields)).toBe(false);
    expect(refsIn(JSON.stringify({ a: "img:abc", b: { c: "img:def-1" }, d: "img: no" }))).toEqual([
      "img:abc",
      "img:def-1",
    ]);
  });
});
