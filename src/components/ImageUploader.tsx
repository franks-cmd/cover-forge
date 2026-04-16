'use client';

import { useCallback, useRef } from 'react';
import { Upload, X } from 'lucide-react';

interface ImageUploaderProps {
  label: string;
  hint?: string;
  multiple?: boolean;
  maxFiles?: number;
  files: File[];
  previews: string[];
  onFilesChange: (files: File[], previews: string[]) => void;
}

export default function ImageUploader({
  label,
  hint,
  multiple = false,
  maxFiles = 1,
  files,
  previews,
  onFilesChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (newFiles: FileList | null) => {
      if (!newFiles) return;
      const added = Array.from(newFiles).slice(0, maxFiles - files.length);
      if (added.length === 0) return;

      const updatedFiles = multiple ? [...files, ...added] : [added[0]];

      // Generate previews
      const previewPromises = updatedFiles.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          })
      );

      Promise.all(previewPromises).then((newPreviews) => {
        onFilesChange(updatedFiles, newPreviews);
      });
    },
    [files, maxFiles, multiple, onFilesChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    onFilesChange(newFiles, newPreviews);
  };

  return (
    <div>
      <label
        className="block text-[10px] uppercase tracking-widest font-mono font-medium mb-1.5"
        style={{ color: 'var(--text-dim)' }}
      >
        {label}
      </label>

      {/* Preview thumbnails */}
      {previews.length > 0 && (
        <div className="flex gap-2 mb-2 flex-wrap">
          {previews.map((preview, i) => (
            <div
              key={i}
              className="relative w-16 h-16 rounded-lg overflow-hidden group"
              style={{ border: '1px solid var(--border-dim)' }}
            >
              <img src={preview} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => removeFile(i)}
                className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                style={{ background: 'rgba(0,0,0,0.6)' }}
              >
                <X size={16} className="text-white" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload zone */}
      {(multiple ? files.length < maxFiles : files.length === 0) && (
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="flex flex-col items-center justify-center py-5 rounded-lg cursor-pointer transition-all duration-200 hover:border-[var(--accent)]"
          style={{
            background: 'var(--bg-input)',
            border: '2px dashed var(--border-dim)',
          }}
        >
          <Upload size={20} style={{ color: 'var(--text-dim)' }} />
          <p className="text-xs mt-1.5" style={{ color: 'var(--text-dim)' }}>
            点击或拖拽上传
          </p>
          {hint && (
            <p className="text-[10px] mt-0.5" style={{ color: 'var(--border-subtle)' }}>
              {hint}
            </p>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple={multiple}
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />
    </div>
  );
}
