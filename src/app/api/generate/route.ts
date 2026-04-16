import { NextResponse } from 'next/server';
import { generateFromText } from '@/lib/gemini';
import type { GenerateRequest } from '@/types';

export async function POST(request: Request) {
  try {
    const body: GenerateRequest = await request.json();
    const { prompt, style, aspectRatio, resolution, title } = body;

    if (!prompt || !style || !aspectRatio || !resolution) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const result = await generateFromText(prompt, style, aspectRatio, resolution, title);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Generate error:', error);
    const message = error instanceof Error ? error.message : '生成失败';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
