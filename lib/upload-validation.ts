export const MAX_RESUME_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024; // 4 MB for PDF/image KYCs

export type AllowedResumeExt = '.pdf' | '.doc' | '.docx';

const RESUME_MIME_BY_EXT: Record<string, string[]> = {
  '.pdf': ['application/pdf'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
};

const DOC_AND_IMAGE_MIME_BY_EXT: Record<string, string[]> = {
  ...RESUME_MIME_BY_EXT,
  '.png': ['image/png'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.webp': ['image/webp'],
};

export function sanitizeUploadFilename(originalName: string): string {
  const base = originalName.split(/[/\\]/).pop() || 'upload';
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.{2,}/g, '.');
  return cleaned.slice(0, 120) || 'upload.bin';
}

export function getLowerExtension(filename: string): string {
  const clean = filename.split(/[/\\]/).pop() || '';
  const idx = clean.lastIndexOf('.');
  if (idx <= 0) return '';
  return clean.slice(idx).toLowerCase();
}

function hasMagicSignature(bytes: Uint8Array, ext: string): boolean {
  if (bytes.length < 4) return false;
  switch (ext) {
    case '.pdf':
      // %PDF-
      return (
        bytes[0] === 0x25 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x44 &&
        bytes[3] === 0x46 &&
        (bytes.length < 5 || bytes[4] === 0x2d)
      );
    case '.doc':
      // D0 CF 11 E0 A1 B1 1A E1 (OLE2 compound file)
      return (
        bytes.length >= 8 &&
        bytes[0] === 0xd0 &&
        bytes[1] === 0xcf &&
        bytes[2] === 0x11 &&
        bytes[3] === 0xe0 &&
        bytes[4] === 0xa1 &&
        bytes[5] === 0xb1 &&
        bytes[6] === 0x1a &&
        bytes[7] === 0xe1
      );
    case '.docx':
      // PK\x03\x04 (ZIP archive)
      return (
        bytes[0] === 0x50 &&
        bytes[1] === 0x4b &&
        bytes[2] === 0x03 &&
        bytes[3] === 0x04
      );
    case '.png':
      // 89 50 4E 47 0D 0A 1A 0A
      return (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
      );
    case '.jpg':
    case '.jpeg':
      // FF D8 FF
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case '.webp':
      // RIFF....WEBP
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    default:
      return false;
  }
}

export interface ValidatedUploadResult {
  ok: boolean;
  error?: string;
  safeFilename?: string;
  ext?: string;
  mimeType?: string;
  buffer?: Buffer;
}

export async function validateUploadedDocument(
  file: File | null | undefined,
  options: { allowImages?: boolean; maxBytes?: number } = {},
): Promise<ValidatedUploadResult> {
  if (!file || file.size === 0) {
    return { ok: false, error: 'Please select a non-empty file to upload.' };
  }

  const maxBytes =
    options.maxBytes ?? (options.allowImages ? MAX_DOCUMENT_BYTES : MAX_RESUME_BYTES);
  if (file.size > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(1);
    return { ok: false, error: `File size exceeds the maximum allowed ${mb} MB limit.` };
  }

  const safeFilename = sanitizeUploadFilename(file.name);
  const ext = getLowerExtension(safeFilename);
  const allowedMap = options.allowImages ? DOC_AND_IMAGE_MIME_BY_EXT : RESUME_MIME_BY_EXT;
  const expectedMimes = allowedMap[ext];

  if (!expectedMimes) {
    const allowedList = Object.keys(allowedMap).join(', ');
    return { ok: false, error: `Unsupported file type. Allowed formats: ${allowedList}.` };
  }

  // Some browsers send empty or generic application/octet-stream for .doc/.docx,
  // so verify explicit non-empty MIME is not an incompatible type, AND verify magic bytes.
  const declaredMime = (file.type || '').toLowerCase();
  if (
    declaredMime &&
    declaredMime !== 'application/octet-stream' &&
    !expectedMimes.includes(declaredMime)
  ) {
    return { ok: false, error: 'File MIME type does not match its extension.' };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  if (!hasMagicSignature(buffer, ext)) {
    return {
      ok: false,
      error: 'Uploaded file signature does not match a valid document format.',
    };
  }

  return {
    ok: true,
    safeFilename,
    ext,
    mimeType: expectedMimes[0],
    buffer,
  };
}
