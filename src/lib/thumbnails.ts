/**
 * Resizes an image file client-side to max width 480px and compresses to
 * JPEG quality ~0.75 before upload, per spec section 4 (Storage).
 * Mirrors the prototype's resizeImageFile, but resolves a Blob (for direct
 * Supabase Storage upload) instead of a data URL.
 */
export function resizeImageFile(file: File, maxW = 480, quality = 0.75): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('image load failed'));
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('encode failed'));
          },
          'image/jpeg',
          quality
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function thumbnailPath(userId: string, reelId: string): string {
  return `${userId}/${reelId}.jpg`;
}
