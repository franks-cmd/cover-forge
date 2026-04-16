'use client';

import type { GenerationMode, Style, AspectRatio, Resolution, TitleMode } from '@/types';
import ModeSelector from './ModeSelector';
import PromptInput from './PromptInput';
import StyleSelector from './StyleSelector';
import RatioSelector from './RatioSelector';
import ResolutionSelector from './ResolutionSelector';
import TitleSettings from './TitleSettings';
import ImageUploader from './ImageUploader';
import { Sparkles, Loader2 } from 'lucide-react';

interface ControlPanelProps {
  mode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
  prompt: string;
  onPromptChange: (value: string) => void;
  style: Style;
  onStyleChange: (style: Style) => void;
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  resolution: Resolution;
  onResolutionChange: (resolution: Resolution) => void;
  titleEnabled: boolean;
  onTitleToggle: (enabled: boolean) => void;
  titleMode: TitleMode;
  onTitleModeChange: (mode: TitleMode) => void;
  mainTitle: string;
  onMainTitleChange: (value: string) => void;
  subTitle: string;
  onSubTitleChange: (value: string) => void;
  personFiles: File[];
  personPreviews: string[];
  onPersonFilesChange: (files: File[], previews: string[]) => void;
  referenceFiles: File[];
  referencePreviews: string[];
  onReferenceFilesChange: (files: File[], previews: string[]) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export default function ControlPanel({
  mode,
  onModeChange,
  prompt,
  onPromptChange,
  style,
  onStyleChange,
  aspectRatio,
  onAspectRatioChange,
  resolution,
  onResolutionChange,
  titleEnabled,
  onTitleToggle,
  titleMode,
  onTitleModeChange,
  mainTitle,
  onMainTitleChange,
  subTitle,
  onSubTitleChange,
  personFiles,
  personPreviews,
  onPersonFilesChange,
  referenceFiles,
  referencePreviews,
  onReferenceFilesChange,
  onGenerate,
  isGenerating,
}: ControlPanelProps) {
  const promptLabel = mode === 'person-background' ? '背景描述' : '提示词';
  const promptPlaceholder =
    mode === 'person-background'
      ? '描述你想要的背景场景...'
      : mode === 'reference'
        ? '描述你想要生成的封面...'
        : '描述你想要的封面画面...';

  return (
    <div
      className="w-[280px] flex-shrink-0 flex flex-col h-full overflow-y-auto"
      style={{
        background: 'var(--bg-panel)',
        borderRight: '1px solid var(--border-dim)',
      }}
    >
      <div className="p-4 space-y-4 flex-1">
        <ModeSelector value={mode} onChange={onModeChange} />

        {/* Person upload (person-background mode) */}
        {mode === 'person-background' && (
          <ImageUploader
            label="上传人物照片"
            hint="建议人物居中、正面、高清"
            files={personFiles}
            previews={personPreviews}
            onFilesChange={onPersonFilesChange}
          />
        )}

        {/* Reference images upload (reference mode) */}
        {mode === 'reference' && (
          <ImageUploader
            label="上传参考图（1-6张）"
            hint="上传风格/构图参考"
            multiple
            maxFiles={6}
            files={referenceFiles}
            previews={referencePreviews}
            onFilesChange={onReferenceFilesChange}
          />
        )}

        <PromptInput
          value={prompt}
          onChange={onPromptChange}
          label={promptLabel}
          placeholder={promptPlaceholder}
        />

        <StyleSelector value={style} onChange={onStyleChange} />
        <RatioSelector value={aspectRatio} onChange={onAspectRatioChange} />
        <ResolutionSelector value={resolution} onChange={onResolutionChange} />

        <TitleSettings
          enabled={titleEnabled}
          onToggle={onTitleToggle}
          mode={titleMode}
          onModeChange={onTitleModeChange}
          mainTitle={mainTitle}
          onMainTitleChange={onMainTitleChange}
          subTitle={subTitle}
          onSubTitleChange={onSubTitleChange}
        />
      </div>

      {/* Generate button */}
      <div className="p-4 pt-0">
        <button
          onClick={onGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="w-full py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: isGenerating
              ? 'var(--bg-input)'
              : 'linear-gradient(135deg, #7c3aed, #a855f7)',
            boxShadow: isGenerating ? 'none' : '0 0 24px var(--accent-glow)',
          }}
        >
          {isGenerating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>生成中...</span>
            </>
          ) : (
            <>
              <Sparkles size={16} />
              <span>生成封面</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
