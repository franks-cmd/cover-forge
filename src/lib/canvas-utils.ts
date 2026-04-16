import type { TextOverlayStyle } from '@/types';

const RESOLUTION_DIMENSIONS: Record<string, { width: number; height: number }> = {
  '16:9': { width: 1920, height: 1080 },
  '4:3': { width: 1440, height: 1080 },
  '1:1': { width: 1080, height: 1080 },
  '9:16': { width: 1080, height: 1920 },
};

export function getDimensions(aspectRatio: string): { width: number; height: number } {
  return RESOLUTION_DIMENSIONS[aspectRatio] || RESOLUTION_DIMENSIONS['16:9'];
}

export function renderTextOnCanvas(
  canvas: HTMLCanvasElement,
  imageBase64: string,
  mainTitle: string,
  subTitle: string | undefined,
  mainStyle: TextOverlayStyle,
  subStyle: TextOverlayStyle
): Promise<void> {
  return new Promise((resolve, reject) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Cannot get canvas context'));
      return;
    }

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw base image
      ctx.drawImage(img, 0, 0);

      // Draw main title
      if (mainTitle) {
        drawText(ctx, mainTitle, mainStyle);
      }

      // Draw subtitle
      if (subTitle) {
        drawText(ctx, subTitle, subStyle);
      }

      resolve();
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = `data:image/png;base64,${imageBase64}`;
  });
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: TextOverlayStyle
) {
  ctx.save();

  ctx.font = `bold ${style.fontSize}px ${style.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Shadow
  if (style.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;
  }

  // Stroke
  if (style.stroke) {
    ctx.strokeStyle = style.strokeColor;
    ctx.lineWidth = Math.max(2, style.fontSize / 15);
    ctx.lineJoin = 'round';
    ctx.strokeText(text, style.x, style.y);
  }

  // Fill
  ctx.fillStyle = style.color;
  ctx.fillText(text, style.x, style.y);

  ctx.restore();
}

export function exportCanvas(canvas: HTMLCanvasElement, filename: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to export canvas'));
      },
      'image/png',
      1.0
    );
  });
}

export function createThumbnail(imageBase64: string, maxWidth = 200): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const ratio = maxWidth / img.width;
      const canvas = document.createElement('canvas');
      canvas.width = maxWidth;
      canvas.height = img.height * ratio;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Cannot get canvas context'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.6).split(',')[1]);
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = `data:image/png;base64,${imageBase64}`;
  });
}
