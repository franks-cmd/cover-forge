export type GenerationMode = 'text-to-image' | 'person-background' | 'reference';

export type Style = 'crypto' | 'news' | 'trendy' | 'minimal' | 'cyberpunk';

export type AspectRatio = '16:9' | '4:3' | '1:1' | '9:16';

export type Resolution = '1K' | '2K' | '4K';

export type TitleMode = 'ai' | 'overlay';

export interface TitleConfig {
  main: string;
  sub?: string;
  mode: TitleMode;
}

export interface TextOverlayStyle {
  fontFamily: string;
  fontSize: number;
  color: string;
  x: number;
  y: number;
  shadow: boolean;
  stroke: boolean;
  strokeColor: string;
}

export interface GenerateRequest {
  prompt: string;
  style: Style;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  title?: TitleConfig;
}

export interface GenerateWithPersonRequest {
  backgroundPrompt: string;
  style: Style;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  title?: TitleConfig;
  // personImage sent as FormData
}

export interface GenerateWithReferenceRequest {
  prompt: string;
  style: Style;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  title?: TitleConfig;
  // referenceImages sent as FormData
}

export interface EditRequest {
  currentImage: string; // base64
  editPrompt: string;
  history: ChatMessage[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string; // base64
}

export interface GenerateResponse {
  image: string; // base64
  text?: string;
}

export interface HistoryItem {
  id: string;
  thumbnail: string; // base64 (small)
  fullImage: string; // base64
  prompt: string;
  style: Style;
  aspectRatio: AspectRatio;
  mode: GenerationMode;
  createdAt: number;
}
