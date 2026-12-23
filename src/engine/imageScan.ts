import jsQR from 'jsqr';

export type ImageScanStage = 'qr' | 'ocr' | 'done';

export interface ImageScanResult {
  text: string;
  source: 'qr' | 'ocr';
  qrPayload?: string;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith('image/')) {
    return 'Please choose an image file (PNG, JPG, or WebP).';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image is too large (max 10 MB).';
  }
  return null;
}

function loadBitmap(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read this image file.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Decodes a QR code locally on an offscreen canvas (handles UPI collect QR
 * codes and phishing QR screenshots in milliseconds before OCR runs).
 */
async function tryDecodeQr(img: HTMLImageElement): Promise<string | null> {
  const maxDim = 1400;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const code = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: 'attemptBoth',
  });
  return code?.data?.trim() || null;
}

function formatQrForAnalyser(rawQr: string): string {
  if (/^upi:\/\//i.test(rawQr)) {
    try {
      const parsed = new URL(rawQr);
      const pa = parsed.searchParams.get('pa') || '';
      const pn = parsed.searchParams.get('pn') || '';
      const am = parsed.searchParams.get('am') || '';
      const tn = parsed.searchParams.get('tn') || '';
      const parts = [
        'UPI QR payment request detected.',
        pa ? `UPI ID: ${pa}` : '',
        pn ? `Name: ${pn}` : '',
        am ? `Amount: ₹${am}` : '',
        tn ? `Note: ${tn}` : '',
      ].filter(Boolean);
      return parts.join(' ');
    } catch {
      return `UPI QR payment link: ${rawQr}`;
    }
  }
  return rawQr;
}

/**
 * Scales up small screenshots slightly for sharper local OCR accuracy.
 */
function prepareOcrCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const maxDim = 1800;
  const naturalMax = Math.max(img.naturalWidth || 1, img.naturalHeight || 1);
  const scale = naturalMax > maxDim ? maxDim / naturalMax : naturalMax < 900 ? 1.5 : 1;
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
  }
  return canvas;
}

function cleanOcrText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Extracts either a QR code payload (instant via jsQR) or screenshot text
 * (lazy-loaded local Tesseract OCR). Nothing is uploaded to any server.
 */
export async function scanImageLocally(
  file: File,
  onProgress?: (stage: ImageScanStage, progress: number) => void
): Promise<ImageScanResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  onProgress?.('qr', 15);
  const img = await loadBitmap(file);

  // 1. Check for UPI / phishing QR code first (instant)
  const qrPayload = await tryDecodeQr(img);
  if (qrPayload) {
    onProgress?.('done', 100);
    return {
      text: formatQrForAnalyser(qrPayload),
      source: 'qr',
      qrPayload,
    };
  }

  // 2. Fall back to local OCR via lazy-loaded tesseract.js
  onProgress?.('ocr', 20);
  const canvas = prepareOcrCanvas(img);
  const { createWorker } = await import('tesseract.js');

  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && typeof m.progress === 'number') {
        const pct = Math.min(98, Math.round(35 + m.progress * 63));
        onProgress?.('ocr', pct);
      } else if (m.status === 'loading tesseract core' || m.status === 'initializing api') {
        onProgress?.('ocr', 25);
      } else if (m.status === 'loading language traineddata') {
        onProgress?.('ocr', 30);
      }
    },
  });

  try {
    const { data } = await worker.recognize(canvas);
    const cleaned = cleanOcrText(data.text || '');
    onProgress?.('done', 100);
    if (!cleaned) {
      throw new Error('No readable text or QR code found in this image.');
    }
    return {
      text: cleaned,
      source: 'ocr',
    };
  } finally {
    await worker.terminate();
  }
}
