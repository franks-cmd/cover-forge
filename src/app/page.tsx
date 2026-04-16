'use client';

import { useState, useRef, useCallback } from 'react';
import type {
  GenerationMode,
  Style,
  AspectRatio,
  Resolution,
  TitleMode,
  TitleConfig,
  TextOverlayStyle,
  ChatMessage,
  HistoryItem,
} from '@/types';
import { getDimensions } from '@/lib/canvas-utils';
import ControlPanel from '@/components/ControlPanel';
import CanvasPreview from '@/components/CanvasPreview';
import TextOverlay from '@/components/TextOverlay';
import EditChat from '@/components/EditChat';
import HistoryPanel from '@/components/HistoryPanel';
import { Clock, Download, Zap } from 'lucide-react';
import { saveAs } from 'file-saver';

function loadHistory(): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('cover-forge-history');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveHistoryToStorage(items: HistoryItem[]) {
  localStorage.setItem('cover-forge-history', JSON.stringify(items.slice(0, 50)));
}

function createThumbnail(base64: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxW = 200;
      const ratio = maxW / img.width;
      canvas.width = maxW;
      canvas.height = img.height * ratio;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.6).split(',')[1]);
    };
    img.src = `data:image/png;base64,${base64}`;
  });
}

export default function Home() {
  const [mode, setMode] = useState<GenerationMode>('text-to-image');
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<Style>('crypto');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [resolution, setResolution] = useState<Resolution>('2K');

  const [titleEnabled, setTitleEnabled] = useState(false);
  const [titleMode, setTitleMode] = useState<TitleMode>('ai');
  const [mainTitle, setMainTitle] = useState('');
  const [subTitle, setSubTitle] = useState('');

  const dims = getDimensions(aspectRatio);
  const [mainTextStyle, setMainTextStyle] = useState<TextOverlayStyle>({
    fontFamily: 'Outfit',
    fontSize: 80,
    color: '#ffffff',
    x: dims.width / 2,
    y: dims.height * 0.35,
    shadow: true,
    stroke: true,
    strokeColor: '#000000',
  });
  const [subTextStyle, setSubTextStyle] = useState<TextOverlayStyle>({
    fontFamily: 'Outfit',
    fontSize: 40,
    color: '#ffffff',
    x: dims.width / 2,
    y: dims.height * 0.5,
    shadow: true,
    stroke: false,
    strokeColor: '#000000',
  });
  const [activeTextField, setActiveTextField] = useState<'main' | 'sub'>('main');

  const [personFiles, setPersonFiles] = useState<File[]>([]);
  const [personPreviews, setPersonPreviews] = useState<string[]>([]);
  const [referenceFiles, setReferenceFiles] = useState<File[]>([]);
  const [referencePreviews, setReferencePreviews] = useState<string[]>([]);

  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(() => loadHistory());

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  const addToHistory = useCallback(
    async (image: string, currentPrompt: string, currentStyle: Style, currentAspectRatio: AspectRatio, currentMode: GenerationMode) => {
      const thumbnail = await createThumbnail(image);
      const item: HistoryItem = {
        id: Date.now().toString(),
        thumbnail,
        fullImage: image,
        prompt: currentPrompt,
        style: currentStyle,
        aspectRatio: currentAspectRatio,
        mode: currentMode,
        createdAt: Date.now(),
      };
      setHistoryItems((prev) => {
        const updated = [item, ...prev].slice(0, 50);
        saveHistoryToStorage(updated);
        return updated;
      });
    },
    []
  );

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    setChatMessages([]);

    try {
      const title: TitleConfig | undefined = titleEnabled
        ? { main: mainTitle, sub: subTitle || undefined, mode: titleMode }
        : undefined;

      let result: { image: string; text?: string };

      if (mode === 'text-to-image') {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, style, aspectRatio, resolution, title }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || '生成失败');
        }
        result = await res.json();
      } else if (mode === 'person-background') {
        if (personFiles.length === 0) throw new Error('请先上传人物照片');
        const formData = new FormData();
        formData.append('personImage', personFiles[0]);
        formData.append('backgroundPrompt', prompt);
        formData.append('style', style);
        formData.append('aspectRatio', aspectRatio);
        formData.append('resolution', resolution);
        if (title) formData.append('title', JSON.stringify(title));

        const res = await fetch('/api/generate-with-person', { method: 'POST', body: formData });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || '生成失败');
        }
        result = await res.json();
      } else {
        if (referenceFiles.length === 0) throw new Error('请先上传参考图');
        const formData = new FormData();
        referenceFiles.forEach((f, i) => formData.append(`referenceImage_${i}`, f));
        formData.append('prompt', prompt);
        formData.append('style', style);
        formData.append('aspectRatio', aspectRatio);
        formData.append('resolution', resolution);
        if (title) formData.append('title', JSON.stringify(title));

        const res = await fetch('/api/generate-with-reference', { method: 'POST', body: formData });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || '生成失败');
        }
        result = await res.json();
      }

      setGeneratedImage(result.image);
      addToHistory(result.image, prompt, style, aspectRatio, mode);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditMessage = async (text: string) => {
    if (!generatedImage) return;
    setIsEditing(true);
    setError(null);

    const userMsg: ChatMessage = { role: 'user', text };
    setChatMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch('/api/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentImage: generatedImage,
          editPrompt: text,
          history: chatMessages,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || '编辑失败');
      }

      const result: { image: string; text?: string } = await res.json();
      setGeneratedImage(result.image);

      const aiMsg: ChatMessage = {
        role: 'model',
        text: result.text || '已完成修改',
        image: result.image,
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : '编辑失败');
      setChatMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsEditing(false);
    }
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (blob) saveAs(blob, `cover-${Date.now()}.png`);
      },
      'image/png',
      1.0
    );
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setGeneratedImage(item.fullImage);
    setPrompt(item.prompt);
    setStyle(item.style);
    setAspectRatio(item.aspectRatio);
    setMode(item.mode);
    setChatMessages([]);
    setHistoryOpen(false);
  };

  const handleHistoryDelete = (id: string) => {
    setHistoryItems((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveHistoryToStorage(updated);
      return updated;
    });
  };

  const handleHistoryClear = () => {
    setHistoryItems([]);
    saveHistoryToStorage([]);
  };

  const showOverlayToolbar = titleEnabled && titleMode === 'overlay' && !!generatedImage;

  return (
    <div className="h-screen flex flex-col">
      {/* Top Bar */}
      <header
        className="flex items-center justify-between px-5 py-2.5 flex-shrink-0"
        style={{
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-dim)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Zap size={18} style={{ color: 'var(--accent)' }} />
            <h1 className="text-base font-bold tracking-tight">封面工坊</h1>
          </div>
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded-md"
            style={{ background: 'var(--accent-subtle)', color: 'var(--accent-bright)' }}
          >
            Nano Banana Pro
          </span>
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span
              className="text-xs px-3 py-1 rounded-lg"
              style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}
            >
              {error}
            </span>
          )}
          <button
            onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all hover:opacity-80"
            style={{
              background: 'var(--bg-input)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-dim)',
            }}
          >
            <Clock size={13} />
            历史记录
          </button>
          <button
            onClick={handleExport}
            disabled={!generatedImage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: generatedImage ? 'var(--accent)' : 'var(--bg-input)',
              color: '#fff',
              boxShadow: generatedImage ? '0 0 16px var(--accent-glow)' : 'none',
            }}
          >
            <Download size={13} />
            导出图片
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 min-h-0">
        <ControlPanel
          mode={mode}
          onModeChange={setMode}
          prompt={prompt}
          onPromptChange={setPrompt}
          style={style}
          onStyleChange={setStyle}
          aspectRatio={aspectRatio}
          onAspectRatioChange={setAspectRatio}
          resolution={resolution}
          onResolutionChange={setResolution}
          titleEnabled={titleEnabled}
          onTitleToggle={setTitleEnabled}
          titleMode={titleMode}
          onTitleModeChange={setTitleMode}
          mainTitle={mainTitle}
          onMainTitleChange={setMainTitle}
          subTitle={subTitle}
          onSubTitleChange={setSubTitle}
          personFiles={personFiles}
          personPreviews={personPreviews}
          onPersonFilesChange={(files, previews) => {
            setPersonFiles(files);
            setPersonPreviews(previews);
          }}
          referenceFiles={referenceFiles}
          referencePreviews={referencePreviews}
          onReferenceFilesChange={(files, previews) => {
            setReferenceFiles(files);
            setReferencePreviews(previews);
          }}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <CanvasPreview
            imageBase64={generatedImage}
            aspectRatio={aspectRatio}
            overlayEnabled={titleEnabled && titleMode === 'overlay'}
            mainTitle={mainTitle}
            subTitle={subTitle}
            mainStyle={mainTextStyle}
            subStyle={subTextStyle}
            isGenerating={isGenerating}
            canvasRef={canvasRef}
          />
          <TextOverlay
            visible={showOverlayToolbar}
            mainStyle={mainTextStyle}
            subStyle={subTextStyle}
            onMainStyleChange={setMainTextStyle}
            onSubStyleChange={setSubTextStyle}
            activeField={activeTextField}
            onActiveFieldChange={setActiveTextField}
          />
        </div>

        <EditChat
          messages={chatMessages}
          onSendMessage={handleEditMessage}
          isEditing={isEditing}
          hasImage={!!generatedImage}
        />
      </div>

      <HistoryPanel
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        items={historyItems}
        onSelect={handleHistorySelect}
        onDelete={handleHistoryDelete}
        onClear={handleHistoryClear}
      />
    </div>
  );
}
