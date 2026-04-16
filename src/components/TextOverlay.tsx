'use client';

import type { TextOverlayStyle } from '@/types';
import { Type, Bold, Palette, Move, Sun, PenLine } from 'lucide-react';

const FONT_OPTIONS = [
  'Outfit',
  'Arial',
  'Georgia',
  'Impact',
  'Verdana',
  'Courier New',
];

const FONT_SIZE_OPTIONS = [24, 36, 48, 64, 80, 96, 120];

const COLOR_PRESETS = ['#ffffff', '#000000', '#ff4444', '#ffaa00', '#44ff44', '#4488ff', '#aa44ff'];

interface TextOverlayProps {
  visible: boolean;
  mainStyle: TextOverlayStyle;
  subStyle: TextOverlayStyle;
  onMainStyleChange: (style: TextOverlayStyle) => void;
  onSubStyleChange: (style: TextOverlayStyle) => void;
  activeField: 'main' | 'sub';
  onActiveFieldChange: (field: 'main' | 'sub') => void;
}

export default function TextOverlay({
  visible,
  mainStyle,
  subStyle,
  onMainStyleChange,
  onSubStyleChange,
  activeField,
  onActiveFieldChange,
}: TextOverlayProps) {
  if (!visible) return null;

  const activeStyle = activeField === 'main' ? mainStyle : subStyle;
  const setActiveStyle = activeField === 'main' ? onMainStyleChange : onSubStyleChange;

  const update = (partial: Partial<TextOverlayStyle>) => {
    setActiveStyle({ ...activeStyle, ...partial });
  };

  return (
    <div
      className="flex items-center gap-3 px-4 py-2 rounded-xl mx-auto mt-3 max-w-fit"
      style={{
        background: 'var(--bg-panel)',
        border: '1px solid var(--border-dim)',
      }}
    >
      {/* Field toggle */}
      <div className="flex gap-1 p-0.5 rounded-md" style={{ background: 'var(--bg-input)' }}>
        <button
          onClick={() => onActiveFieldChange('main')}
          className="px-2 py-1 rounded text-[10px] font-medium cursor-pointer transition-all"
          style={{
            background: activeField === 'main' ? 'var(--accent)' : 'transparent',
            color: activeField === 'main' ? '#fff' : 'var(--text-dim)',
          }}
        >
          主标题
        </button>
        <button
          onClick={() => onActiveFieldChange('sub')}
          className="px-2 py-1 rounded text-[10px] font-medium cursor-pointer transition-all"
          style={{
            background: activeField === 'sub' ? 'var(--accent)' : 'transparent',
            color: activeField === 'sub' ? '#fff' : 'var(--text-dim)',
          }}
        >
          副标题
        </button>
      </div>

      <div className="w-px h-5" style={{ background: 'var(--border-dim)' }} />

      {/* Font */}
      <div className="flex items-center gap-1">
        <Type size={12} style={{ color: 'var(--text-dim)' }} />
        <select
          value={activeStyle.fontFamily}
          onChange={(e) => update({ fontFamily: e.target.value })}
          className="text-[11px] rounded px-1 py-0.5 cursor-pointer"
          style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)', border: 'none' }}
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Size */}
      <div className="flex items-center gap-1">
        <Bold size={12} style={{ color: 'var(--text-dim)' }} />
        <select
          value={activeStyle.fontSize}
          onChange={(e) => update({ fontSize: Number(e.target.value) })}
          className="text-[11px] rounded px-1 py-0.5 cursor-pointer"
          style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)', border: 'none' }}
        >
          {FONT_SIZE_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}px</option>
          ))}
        </select>
      </div>

      {/* Color */}
      <div className="flex items-center gap-1">
        <Palette size={12} style={{ color: 'var(--text-dim)' }} />
        <div className="flex gap-0.5">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c}
              onClick={() => update({ color: c })}
              className="w-4 h-4 rounded-full cursor-pointer transition-transform hover:scale-125"
              style={{
                background: c,
                border: activeStyle.color === c ? '2px solid var(--accent)' : '1px solid var(--border-subtle)',
              }}
            />
          ))}
        </div>
      </div>

      <div className="w-px h-5" style={{ background: 'var(--border-dim)' }} />

      {/* Position (Y offset) */}
      <div className="flex items-center gap-1">
        <Move size={12} style={{ color: 'var(--text-dim)' }} />
        <input
          type="range"
          min={50}
          max={1000}
          value={activeStyle.y}
          onChange={(e) => update({ y: Number(e.target.value) })}
          className="w-16 h-1 accent-[#8b5cf6]"
        />
      </div>

      {/* Shadow toggle */}
      <button
        onClick={() => update({ shadow: !activeStyle.shadow })}
        className="p-1.5 rounded-md cursor-pointer transition-all"
        style={{
          background: activeStyle.shadow ? 'var(--accent)' : 'var(--bg-input)',
          color: activeStyle.shadow ? '#fff' : 'var(--text-dim)',
        }}
        title="阴影"
      >
        <Sun size={12} />
      </button>

      {/* Stroke toggle */}
      <button
        onClick={() => update({ stroke: !activeStyle.stroke })}
        className="p-1.5 rounded-md cursor-pointer transition-all"
        style={{
          background: activeStyle.stroke ? 'var(--accent)' : 'var(--bg-input)',
          color: activeStyle.stroke ? '#fff' : 'var(--text-dim)',
        }}
        title="描边"
      >
        <PenLine size={12} />
      </button>
    </div>
  );
}
