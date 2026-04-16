'use client';

import type { TitleMode } from '@/types';

interface TitleSettingsProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  mode: TitleMode;
  onModeChange: (mode: TitleMode) => void;
  mainTitle: string;
  onMainTitleChange: (value: string) => void;
  subTitle: string;
  onSubTitleChange: (value: string) => void;
}

export default function TitleSettings({
  enabled,
  onToggle,
  mode,
  onModeChange,
  mainTitle,
  onMainTitleChange,
  subTitle,
  onSubTitleChange,
}: TitleSettingsProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label
          className="text-[10px] uppercase tracking-widest font-mono font-medium"
          style={{ color: 'var(--text-dim)' }}
        >
          标题设置
        </label>
        <button
          onClick={() => onToggle(!enabled)}
          className="relative w-9 h-5 rounded-full transition-all duration-200 cursor-pointer"
          style={{
            background: enabled ? 'var(--accent)' : 'var(--bg-input)',
            border: `1px solid ${enabled ? 'var(--accent)' : 'var(--border-dim)'}`,
          }}
        >
          <span
            className="absolute top-0.5 w-3.5 h-3.5 rounded-full transition-all duration-200"
            style={{
              left: enabled ? '18px' : '2px',
              background: enabled ? '#fff' : 'var(--text-dim)',
            }}
          />
        </button>
      </div>

      {enabled && (
        <div className="space-y-2">
          {/* Mode toggle */}
          <div className="flex gap-1 p-0.5 rounded-lg" style={{ background: 'var(--bg-input)' }}>
            <button
              onClick={() => onModeChange('ai')}
              className="flex-1 py-1.5 rounded-md text-[11px] font-medium transition-all duration-200 cursor-pointer"
              style={{
                background: mode === 'ai' ? 'var(--accent)' : 'transparent',
                color: mode === 'ai' ? '#fff' : 'var(--text-dim)',
              }}
            >
              AI 生成
            </button>
            <button
              onClick={() => onModeChange('overlay')}
              className="flex-1 py-1.5 rounded-md text-[11px] font-medium transition-all duration-200 cursor-pointer"
              style={{
                background: mode === 'overlay' ? 'var(--accent)' : 'transparent',
                color: mode === 'overlay' ? '#fff' : 'var(--text-dim)',
              }}
            >
              前端叠加
            </button>
          </div>

          {/* Title inputs */}
          <input
            type="text"
            value={mainTitle}
            onChange={(e) => onMainTitleChange(e.target.value)}
            placeholder="主标题（必填）"
            className="w-full rounded-lg px-3 py-2 text-sm focus-ring transition-all duration-200"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-dim)',
              color: 'var(--text-primary)',
            }}
          />
          <input
            type="text"
            value={subTitle}
            onChange={(e) => onSubTitleChange(e.target.value)}
            placeholder="副标题（可选）"
            className="w-full rounded-lg px-3 py-2 text-sm focus-ring transition-all duration-200"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-dim)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      )}
    </div>
  );
}
