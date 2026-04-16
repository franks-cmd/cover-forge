import { NextResponse } from 'next/server';
import { editImage } from '@/lib/gemini';
import type { EditRequest } from '@/types';

export async function POST(request: Request) {
  try {
    const body: EditRequest = await request.json();
    const { currentImage, editPrompt, history } = body;

    if (!currentImage || !editPrompt) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const result = await editImage(currentImage, editPrompt, history || []);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Edit error:', error);
    const message = error instanceof Error ? error.message : '编辑失败';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
