'use client';

import { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '@/types';
import { Send, Loader2, MessageSquare } from 'lucide-react';

interface EditChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isEditing: boolean;
  hasImage: boolean;
}

export default function EditChat({ messages, onSendMessage, isEditing, hasImage }: EditChatProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isEditing) return;
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <div
      className="w-[260px] flex-shrink-0 flex flex-col h-full"
      style={{
        background: 'var(--bg-panel)',
        borderLeft: '1px solid var(--border-dim)',
      }}
    >
      {/* Header */}
      <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border-dim)' }}>
        <div className="flex items-center gap-2">
          <MessageSquare size={14} style={{ color: 'var(--accent)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            修图对话
          </span>
        </div>
        <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-dim)' }}>
          多轮对话编辑
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <MessageSquare size={32} style={{ color: 'var(--border-subtle)' }} />
            <p className="text-xs mt-3" style={{ color: 'var(--text-dim)' }}>
              {hasImage
                ? '输入修改指令，AI 将帮你调整封面'
                : '先生成一张封面，然后在这里修改'}
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className="rounded-lg px-3 py-2 text-xs"
            style={{
              background: msg.role === 'user' ? 'var(--bg-input)' : 'rgba(16, 185, 129, 0.06)',
              border: `1px solid ${msg.role === 'user' ? 'var(--border-dim)' : 'rgba(16, 185, 129, 0.1)'}`,
            }}
          >
            <div
              className="text-[10px] font-mono font-medium mb-1"
              style={{ color: msg.role === 'user' ? 'var(--accent)' : 'var(--success)' }}
            >
              {msg.role === 'user' ? '你' : 'AI'}
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>{msg.text}</p>
          </div>
        ))}

        {isEditing && (
          <div
            className="rounded-lg px-3 py-2 text-xs shimmer"
            style={{ background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.1)' }}
          >
            <div className="flex items-center gap-1.5" style={{ color: 'var(--success)' }}>
              <Loader2 size={12} className="animate-spin" />
              <span className="text-[10px] font-mono">AI 正在修改...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3" style={{ borderTop: '1px solid var(--border-dim)' }}>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={hasImage ? '描述需要修改的地方...' : '先生成封面'}
            disabled={!hasImage || isEditing}
            className="flex-1 rounded-lg px-3 py-2 text-xs focus-ring disabled:opacity-40"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-dim)',
              color: 'var(--text-primary)',
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || !hasImage || isEditing}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: input.trim() ? 'var(--accent)' : 'var(--bg-input)',
              boxShadow: input.trim() ? '0 0 12px var(--accent-glow)' : 'none',
            }}
          >
            <Send size={14} className="text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
