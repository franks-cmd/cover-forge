'use client';

import type { HistoryItem } from '@/types';
import { X, Clock, Trash2 } from 'lucide-react';
import { STYLE_PRESETS } from '@/lib/styles';

interface HistoryPanelProps {
  open: boolean;
  onClose: () => void;
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export default function HistoryPanel({ open, onClose, items, onSelect, onDelete, onClear }: HistoryPanelProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div
        className="w-[640px] max-h-[80vh] rounded-2xl overflow-hidden flex flex-col"
        style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border-dim)' }}>
          <div className="flex items-center gap-2">
            <Clock size={16} style={{ color: 'var(--accent)' }} />
            <span className="text-sm font-semibold">历史记录</span>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                onClick={onClear}
                className="text-[11px] px-2.5 py-1 rounded-lg cursor-pointer transition-all hover:opacity-80"
                style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}
              >
                清空全部
              </button>
            )}
            <button onClick={onClose} className="p-1 rounded-lg cursor-pointer hover:opacity-70" style={{ color: 'var(--text-dim)' }}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Clock size={32} style={{ color: 'var(--border-subtle)' }} />
              <p className="text-sm mt-3" style={{ color: 'var(--text-dim)' }}>暂无历史记录</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group rounded-xl overflow-hidden cursor-pointer transition-all hover:scale-[1.02]"
                  style={{ background: 'var(--bg-input)', border: '1px solid var(--border-dim)' }}
                  onClick={() => onSelect(item)}
                >
                  <div className="relative aspect-video">
                    <img
                      src={`data:image/jpeg;base64,${item.thumbnail}`}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                      className="absolute top-1.5 right-1.5 p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      style={{ background: 'rgba(0,0,0,0.7)' }}
                    >
                      <Trash2 size={12} style={{ color: 'var(--danger)' }} />
                    </button>
                  </div>
                  <div className="p-2">
                    <p className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                      {item.prompt}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded"
                        style={{ background: 'var(--accent-subtle)', color: 'var(--accent-bright)' }}
                      >
                        {STYLE_PRESETS[item.style].label}
                      </span>
                      <span className="text-[9px]" style={{ color: 'var(--text-dim)' }}>
                        {item.aspectRatio}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
