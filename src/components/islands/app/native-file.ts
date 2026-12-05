/**
 * Phone app only (loaded with import() in the PUBLIC_APP build, never on the website).
 * Writes the file to the app's cache folder and opens the phone's share sheet, where the user
 * can save it (Files, Drive), send it (WhatsApp, email) or print it.
 */
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { logger } from "../../../lib/log";

const log = logger("file");

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      resolve(url.slice(url.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(blob);
  });
}

export async function shareFile(
  blob: Blob,
  name: string,
  text?: string,
): Promise<"shared" | "cancelled"> {
  const { uri } = await Filesystem.writeFile({
    path: name,
    data: await toBase64(blob),
    directory: Directory.Cache,
  });
  try {
    await Share.share({ files: [uri], text, dialogTitle: name });
    return "shared";
  } catch (e) {
    // Closing the sheet is not an error.
    if (/cancel/i.test(e instanceof Error ? e.message : String(e))) return "cancelled";
    throw e;
  }
}

/** saveFile() in the app: the share sheet, with failures logged (they show in bug reports). */
export function saveToPhone(blob: Blob, name: string): void {
  shareFile(blob, name).catch((e: unknown) => log.warn("could not hand the file to the phone", e));
}
