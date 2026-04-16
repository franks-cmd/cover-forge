import { NextResponse } from 'next/server';
import { generateWithPerson } from '@/lib/gemini';
import type { Style, AspectRatio, Resolution, TitleConfig } from '@/types';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const personImage = formData.get('personImage') as File | null;
    const backgroundPrompt = formData.get('backgroundPrompt') as string;
    const style = formData.get('style') as Style;
    const aspectRatio = formData.get('aspectRatio') as AspectRatio;
    const resolution = formData.get('resolution') as Resolution;
    const titleStr = formData.get('title') as string | null;

    if (!personImage || !backgroundPrompt || !style || !aspectRatio || !resolution) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const title: TitleConfig | undefined = titleStr ? JSON.parse(titleStr) : undefined;

    const arrayBuffer = await personImage.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    const result = await generateWithPerson(
      base64,
      personImage.type,
      backgroundPrompt,
      style,
      aspectRatio,
      resolution,
      title
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error('Generate with person error:', error);
    const message = error instanceof Error ? error.message : '生成失败';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
