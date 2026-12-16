/**
 * Client-Side Auto Image Compressor & Google Discover Optimizer
 * Resizes and crops images to Google Discover's optimal 16:9 ratio (1200x675)
 * and compresses them to high-clarity WebP format under 150KB.
 */

export interface ImageOptimizationResult {
  dataUrl: string;
  blob: Blob;
  originalSizeKb: number;
  compressedSizeKb: number;
  reductionPercent: number;
  width: number;
  height: number;
  format: string;
}

export async function optimizeDiscoverImage(
  file: File,
  targetWidth = 1200,
  targetHeight = 675,
  maxSizeKb = 150
): Promise<ImageOptimizationResult> {
  const originalSizeKb = Math.round(file.size / 1024);

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = async () => {
      URL.revokeObjectURL(objectUrl);

      try {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Failed to acquire canvas 2D rendering context'));
          return;
        }

        // Enable high-quality smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Calculate aspect-ratio cover crop
        const imgAspect = img.width / img.height;
        const targetAspect = targetWidth / targetHeight;

        let sx = 0;
        let sy = 0;
        let sWidth = img.width;
        let sHeight = img.height;

        if (imgAspect > targetAspect) {
          // Source image is wider than target: crop left and right
          sWidth = img.height * targetAspect;
          sx = (img.width - sWidth) / 2;
        } else {
          // Source image is taller than target: crop top and bottom
          sHeight = img.width / targetAspect;
          sy = (img.height - sHeight) / 2;
        }

        // Fill background with slate-900 before drawing to prevent transparency issues
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, targetWidth, targetHeight);

        // Draw cropped image into 1200x675 canvas
        ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetWidth, targetHeight);

        // Helper to produce WebP blob
        const getBlobAtQuality = (quality: number): Promise<Blob> => {
          return new Promise((res, rej) => {
            canvas.toBlob(
              (blob) => {
                if (blob) res(blob);
                else rej(new Error('Canvas toBlob conversion failed'));
              },
              'image/webp',
              quality
            );
          });
        };

        // Iterative compression to satisfy maxSizeKb (target < 150KB)
        let quality = 0.88;
        let finalBlob = await getBlobAtQuality(quality);

        while (finalBlob.size / 1024 > maxSizeKb && quality > 0.45) {
          quality -= 0.1;
          finalBlob = await getBlobAtQuality(quality);
        }

        const compressedSizeKb = Math.round(finalBlob.size / 1024);
        const reductionPercent = Math.max(
          0,
          Math.round(((originalSizeKb - compressedSizeKb) / Math.max(originalSizeKb, 1)) * 100)
        );

        // Convert blob to Data URL for instant rendering & state storage
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({
            dataUrl: reader.result as string,
            blob: finalBlob,
            originalSizeKb,
            compressedSizeKb,
            reductionPercent,
            width: targetWidth,
            height: targetHeight,
            format: 'image/webp',
          });
        };
        reader.onerror = () => reject(new Error('Failed to read compressed image blob as Data URL'));
        reader.readAsDataURL(finalBlob);
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load selected image file into memory'));
    };

    img.src = objectUrl;
  });
}
