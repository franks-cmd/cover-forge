'use client';

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
}

export default function PromptInput({ value, onChange, placeholder, label }: PromptInputProps) {
  return (
    <div>
      <label
        className="block text-[10px] uppercase tracking-widest font-mono font-medium mb-1.5"
        style={{ color: 'var(--text-dim)' }}
      >
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || '描述你想要的封面画面...'}
        rows={3}
        className="w-full rounded-lg px-3 py-2.5 text-sm resize-none focus-ring transition-all duration-200"
        style={{
          background: 'var(--bg-input)',
          border: '1px solid var(--border-dim)',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
}
