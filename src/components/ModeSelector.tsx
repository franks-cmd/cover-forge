'use client';

import type { GenerationMode } from '@/types';
import { ImageIcon, UserCircle, Images } from 'lucide-react';

const MODES: { key: GenerationMode; label: string; icon: typeof ImageIcon }[] = [
  { key: 'text-to-image', label: '文字生图', icon: ImageIcon },
  { key: 'person-background', label: '人物换背景', icon: UserCircle },
  { key: 'reference', label: '参考图', icon: Images },
];

interface ModeSelectorProps {
  value: GenerationMode;
  onChange: (mode: GenerationMode) => void;
}

export default function ModeSelector({ value, onChange }: ModeSelectorProps) {
  return (
    <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-input)' }}>
      {MODES.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer"
          style={{
            background: value === key ? 'var(--accent)' : 'transparent',
            color: value === key ? '#fff' : 'var(--text-dim)',
            boxShadow: value === key ? '0 0 16px var(--accent-glow)' : 'none',
          }}
        >
          <Icon size={14} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
