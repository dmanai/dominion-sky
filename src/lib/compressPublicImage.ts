const MAX_PUBLIC_IMAGE_BYTES = 300 * 1024; // Hard 300 KB ceiling for Sky

/**
 * Compresses any uploaded image client-side to WebP/JPEG strictly under 300 KB
 * to protect free-tier storage egress and load fast on low-signal connections.
 */
export async function compressPublicImageUnder300KB(file: File): Promise<{
  blob: Blob;
  sizeKB: number;
  width: number;
  height: number;
}> {
  const bitmap = await createImageBitmap(file);
  let width = bitmap.width;
  let height = bitmap.height;
  const maxDim = 1400;

  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  let quality = 0.84;
  let blob: Blob | null = null;

  for (let attempt = 0; attempt < 8; attempt++) {
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);

    blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', quality)
    );

    if (blob && blob.size <= MAX_PUBLIC_IMAGE_BYTES) {
      break;
    }
    quality = Math.max(0.45, quality - 0.1);
    width = Math.round(width * 0.85);
    height = Math.round(height * 0.85);
  }

  bitmap.close();
  if (!blob || blob.size > MAX_PUBLIC_IMAGE_BYTES) {
    throw new Error('Could not compress image under 300 KB limit.');
  }

  return {
    blob,
    sizeKB: Math.round(blob.size / 1024),
    width,
    height,
  };
}
