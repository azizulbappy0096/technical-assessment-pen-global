import "server-only";

import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { isUuid } from "./identifiers";

const directory = path.resolve(process.cwd(), "uploads");

function location(key: string) {
  if (!isUuid(key) && !/^[a-f0-9]{16}\.(pdf|docx)$/.test(key)) throw new Error("Invalid file key.");
  return path.join(directory, key);
}

// Check ZIP directory entries without decompressing user-supplied data.
function isWordDocument(bytes: Buffer) {
  const end = bytes.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0 || end + 22 > bytes.length || bytes.readUInt32LE(0) !== 0x04034b50) return false;

  let offset = bytes.readUInt32LE(end + 16);
  const names = new Set<string>();
  while (offset + 46 <= end && bytes.readUInt32LE(offset) === 0x02014b50) {
    const length = bytes.readUInt16LE(offset + 28);
    const next =
      offset + 46 + length + bytes.readUInt16LE(offset + 30) + bytes.readUInt16LE(offset + 32);
    if (next > end) return false;
    names.add(bytes.toString("utf8", offset + 46, offset + 46 + length));
    offset = next;
  }

  return offset === end && names.has("[Content_Types].xml") && names.has("word/document.xml");
}

export function fileType(name: string, bytes: Buffer): "PDF" | "DOCX" | null {
  if (
    /\.pdf$/i.test(name) &&
    bytes.subarray(0, 5).toString() === "%PDF-" &&
    bytes.lastIndexOf("%%EOF") >= 5
  )
    return "PDF";
  if (/\.docx$/i.test(name) && isWordDocument(bytes)) return "DOCX";
  return null;
}

export async function storeFile(bytes: Buffer, type: "PDF" | "DOCX") {
  await mkdir(directory, { recursive: true });
  const key = randomBytes(8).toString("hex") + "." + type.toLowerCase();
  await writeFile(location(key), bytes, { flag: "wx", mode: 0o600 });
  return key;
}
export function readSubmission(key: string) {
  return readFile(location(key));
}
export async function removeFile(key: string) {
  try {
    await unlink(location(key));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}
