export type AssetFolder = 'brand' | 'products' | 'leadership' | 'projects' | 'blogs' | 'banners';

const EXTENSION_MIME_MAP: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml',
};

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

export function resolveImageMimeType(fileName: string, rawType: string): string {
  const normalized = (rawType || '').trim().toLowerCase();
  if (normalized && ALLOWED_IMAGE_TYPES.has(normalized)) {
    return normalized === 'image/jpg' ? 'image/jpeg' : normalized;
  }
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  return EXTENSION_MIME_MAP[ext] || '';
}

export function validateImageFileMeta(
  file: { name: string; type: string; size: number },
  folder: AssetFolder,
): { mimeType: string } {
  const mimeType = resolveImageMimeType(file.name, file.type);
  if (!mimeType) {
    throw new Error('Only JPG, PNG, WebP, or SVG images are supported.');
  }
  const maxMb = folder === 'brand' ? 4 : 10;
  const maxBytes = maxMb * 1024 * 1024;
  if (file.size <= 0) {
    throw new Error('Selected image file is empty.');
  }
  if (file.size > maxBytes) {
    throw new Error(`File exceeds the ${maxMb}MB upload limit.`);
  }
  return { mimeType };
}

export function getTargetDimensionsForFolder(folder: AssetFolder): { maxWidth: number; maxHeight: number } {
  switch (folder) {
    case 'banners':
      return { maxWidth: 1920, maxHeight: 768 };
    case 'projects':
    case 'blogs':
      return { maxWidth: 1280, maxHeight: 720 };
    case 'brand':
      return { maxWidth: 512, maxHeight: 512 };
    case 'leadership':
    case 'products':
    default:
      return { maxWidth: 800, maxHeight: 800 };
  }
}

export function computeScaledDimensions(
  srcWidth: number,
  srcHeight: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  if (srcWidth <= 0 || srcHeight <= 0) {
    return { width: maxWidth, height: maxHeight };
  }
  const ratio = Math.min(maxWidth / srcWidth, maxHeight / srcHeight, 1);
  return {
    width: Math.max(1, Math.round(srcWidth * ratio)),
    height: Math.max(1, Math.round(srcHeight * ratio)),
  };
}

export function sanitizeSvgMarkup(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/javascript:/gi, '');
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to decode selected image file.'));
    img.src = src;
  });
}

/**
 * Optimizes an image client-side into a compact Data URL (< ~220 KB) so that
 * portraits, hero banners, blog covers, and product photos always persist reliably
 * inside Firestore CMS/catalog documents even when Firebase Cloud Storage is not enabled.
 */
export async function compressImageFileToDataUrl(
  file: File,
  folder: AssetFolder,
): Promise<string> {
  const { mimeType } = validateImageFileMeta(file, folder);

  if (mimeType === 'image/svg+xml') {
    const raw = await file.text();
    const cleaned = sanitizeSvgMarkup(raw);
    if (cleaned.length > 200_000) {
      throw new Error('SVG file is too large after optimization.');
    }
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleaned)}`;
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadHtmlImage(rawDataUrl);
  const { maxWidth, maxHeight } = getTargetDimensionsForFolder(folder);
  const { width, height } = computeScaledDimensions(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    maxWidth,
    maxHeight,
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return rawDataUrl;
  }

  // Fill neutral light background for transparent PNGs converted to JPEG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const targetMaxLength = folder === 'banners' ? 210_000 : 220_000; // Well below Firestore's 1 MiB document cap even with multi-banner CMS
  const qualities = [0.84, 0.72, 0.58, 0.45];

  for (const q of qualities) {
    const webp = canvas.toDataURL('image/webp', q);
    if (webp.startsWith('data:image/webp') && webp.length <= targetMaxLength) {
      return webp;
    }
    const jpeg = canvas.toDataURL('image/jpeg', q);
    if (jpeg.length <= targetMaxLength) {
      return jpeg;
    }
  }

  // Final smaller resize pass if source was extraordinarily dense
  const halfCanvas = document.createElement('canvas');
  halfCanvas.width = Math.max(1, Math.round(width * 0.65));
  halfCanvas.height = Math.max(1, Math.round(height * 0.65));
  const halfCtx = halfCanvas.getContext('2d');
  if (halfCtx) {
    halfCtx.fillStyle = '#FFFFFF';
    halfCtx.fillRect(0, 0, halfCanvas.width, halfCanvas.height);
    halfCtx.drawImage(canvas, 0, 0, halfCanvas.width, halfCanvas.height);
    return halfCanvas.toDataURL('image/jpeg', 0.65);
  }

  return canvas.toDataURL('image/jpeg', 0.5);
}
