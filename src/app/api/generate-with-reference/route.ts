import { NextResponse } from 'next/server';
import { generateWithReference } from '@/lib/gemini';
import type { Style, AspectRatio, Resolution, TitleConfig } from '@/types';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const style = formData.get('style') as Style;
    const aspectRatio = formData.get('aspectRatio') as AspectRatio;
    const resolution = formData.get('resolution') as Resolution;
    const prompt = formData.get('prompt') as string;
    const titleStr = formData.get('title') as string | null;

    if (!prompt || !style || !aspectRatio || !resolution) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const title: TitleConfig | undefined = titleStr ? JSON.parse(titleStr) : undefined;

    // Collect all reference images
    const referenceImages: Array<{ base64: string; mimeType: string }> = [];
    for (let i = 0; i < 6; i++) {
      const file = formData.get(`referenceImage_${i}`) as File | null;
      if (file) {
        const arrayBuffer = await file.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString('base64');
        referenceImages.push({ base64, mimeType: file.type });
      }
    }

    if (referenceImages.length === 0) {
      return NextResponse.json({ error: '请至少上传一张参考图' }, { status: 400 });
    }

    const result = await generateWithReference(
      referenceImages,
      prompt,
      style,
      aspectRatio,
      resolution,
      title
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error('Generate with reference error:', error);
    const message = error instanceof Error ? error.message : '生成失败';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
