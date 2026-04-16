import { GoogleGenAI, type Content } from '@google/genai';
import type { Style, AspectRatio, Resolution, TitleConfig, ChatMessage } from '@/types';
import { enhancePrompt } from './styles';

const RESOLUTION_MAP: Record<Resolution, string> = {
  '1K': '1K',
  '2K': '2K',
  '4K': '4K',
};

const MODEL_ID = 'gemini-3-pro-image-preview';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error('GOOGLE_API_KEY is not configured');

  const baseUrl = process.env.GOOGLE_API_BASE_URL;
  if (baseUrl) {
    return new GoogleGenAI({
      apiKey,
      httpOptions: { baseUrl },
    });
  }

  return new GoogleGenAI({ apiKey });
}

export async function generateFromText(
  prompt: string,
  style: Style,
  aspectRatio: AspectRatio,
  resolution: Resolution,
  title?: TitleConfig
): Promise<{ image: string; text?: string }> {
  const client = getClient();
  const enhanced = enhancePrompt(prompt, style, title);

  const response = await client.models.generateContent({
    model: MODEL_ID,
    contents: enhanced,
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: {
        aspectRatio,
        imageSize: RESOLUTION_MAP[resolution],
      },
    },
  });

  return extractImageResponse(response);
}

export async function generateWithPerson(
  personImageBase64: string,
  personMimeType: string,
  backgroundPrompt: string,
  style: Style,
  aspectRatio: AspectRatio,
  resolution: Resolution,
  title?: TitleConfig
): Promise<{ image: string; text?: string }> {
  const client = getClient();
  const enhanced = enhancePrompt(backgroundPrompt, style, title);

  const response = await client.models.generateContent({
    model: MODEL_ID,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: personMimeType,
              data: personImageBase64,
            },
          },
          {
            text: `Keep this person exactly as they are. Place them in a new background scene: ${enhanced}. The person should be the main subject, naturally composited into the new background.`,
          },
        ],
      },
    ],
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: {
        aspectRatio,
        imageSize: RESOLUTION_MAP[resolution],
      },
    },
  });

  return extractImageResponse(response);
}

export async function generateWithReference(
  referenceImages: Array<{ base64: string; mimeType: string }>,
  prompt: string,
  style: Style,
  aspectRatio: AspectRatio,
  resolution: Resolution,
  title?: TitleConfig
): Promise<{ image: string; text?: string }> {
  const client = getClient();
  const enhanced = enhancePrompt(prompt, style, title);

  const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];

  for (const img of referenceImages) {
    parts.push({
      inlineData: {
        mimeType: img.mimeType,
        data: img.base64,
      },
    });
  }

  parts.push({
    text: `Use the above images as style and composition references. Generate a new cover image: ${enhanced}`,
  });

  const response = await client.models.generateContent({
    model: MODEL_ID,
    contents: [{ role: 'user', parts }],
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: {
        aspectRatio,
        imageSize: RESOLUTION_MAP[resolution],
      },
    },
  });

  return extractImageResponse(response);
}

export async function editImage(
  currentImageBase64: string,
  editPrompt: string,
  history: ChatMessage[]
): Promise<{ image: string; text?: string }> {
  const client = getClient();

  const contents: Content[] = [];

  for (const msg of history) {
    const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];
    if (msg.image) {
      parts.push({
        inlineData: {
          mimeType: 'image/png',
          data: msg.image,
        },
      });
    }
    if (msg.text) {
      parts.push({ text: msg.text });
    }
    contents.push({ role: msg.role, parts });
  }

  // Add current edit request
  contents.push({
    role: 'user',
    parts: [
      {
        inlineData: {
          mimeType: 'image/png',
          data: currentImageBase64,
        },
      },
      {
        text: `Edit this image: ${editPrompt}`,
      },
    ],
  });

  const response = await client.models.generateContent({
    model: MODEL_ID,
    contents,
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
    },
  });

  return extractImageResponse(response);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractImageResponse(response: any): { image: string; text?: string } {
  let image = '';
  let text = '';

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData?.data) {
        image = part.inlineData.data;
      }
      if (part.text) {
        text = part.text;
      }
    }
  }

  if (!image) {
    throw new Error('No image generated');
  }

  return { image, text: text || undefined };
}
