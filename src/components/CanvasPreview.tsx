'use client';

import { useRef, useEffect, useCallback } from 'react';
import type { TextOverlayStyle } from '@/types';
import { getDimensions } from '@/lib/canvas-utils';
import { ImageIcon } from 'lucide-react';

interface CanvasPreviewProps {
  imageBase64: string | null;
  aspectRatio: string;
  overlayEnabled: boolean;
  mainTitle: string;
  subTitle: string;
  mainStyle: TextOverlayStyle;
  subStyle: TextOverlayStyle;
  isGenerating: boolean;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export default function CanvasPreview({
  imageBase64,
  aspectRatio,
  overlayEnabled,
  mainTitle,
  subTitle,
  mainStyle,
  subStyle,
  isGenerating,
  canvasRef,
}: CanvasPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dimensions = getDimensions(aspectRatio);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageBase64) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      if (overlayEnabled) {
        if (mainTitle) {
          drawText(ctx, mainTitle, mainStyle);
        }
        if (subTitle) {
          drawText(ctx, subTitle, subStyle);
        }
      }
    };
    img.src = `data:image/png;base64,${imageBase64}`;
  }, [imageBase64, overlayEnabled, mainTitle, subTitle, mainStyle, subStyle, canvasRef]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  return (
    <div
      ref={containerRef}
      className="flex-1 flex flex-col items-center justify-center p-6"
      style={{ background: 'var(--bg-primary)' }}
    >
      {imageBase64 ? (
        <div className="relative w-full max-w-[90%]" style={{ aspectRatio: `${dimensions.width}/${dimensions.height}` }}>
          <canvas
            ref={canvasRef}
            className="w-full h-full rounded-lg object-contain"
            style={{
              boxShadow: '0 8px 40px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.1)',
            }}
          />
        </div>
      ) : (
        <div
          className="w-full max-w-[90%] rounded-xl flex flex-col items-center justify-center relative overflow-hidden"
          style={{
            aspectRatio: `${dimensions.width}/${dimensions.height}`,
            background: 'var(--bg-secondary)',
            border: '2px dashed var(--border-dim)',
          }}
        >
          {isGenerating ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
              <p className="text-sm" style={{ color: 'var(--text-dim)' }}>AI 正在创作中...</p>
            </div>
          ) : (
            <>
              <ImageIcon size={48} style={{ color: 'var(--border-subtle)' }} />
              <p className="text-sm mt-3" style={{ color: 'var(--text-dim)' }}>
                生成的封面将显示在此处
              </p>
              <p className="text-xs mt-1 font-mono" style={{ color: 'var(--border-subtle)' }}>
                {dimensions.width} x {dimensions.height}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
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

  if (style.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;
  }

  if (style.stroke) {
    ctx.strokeStyle = style.strokeColor;
    ctx.lineWidth = Math.max(2, style.fontSize / 15);
    ctx.lineJoin = 'round';
    ctx.strokeText(text, style.x, style.y);
  }

  ctx.fillStyle = style.color;
  ctx.fillText(text, style.x, style.y);
  ctx.restore();
}
