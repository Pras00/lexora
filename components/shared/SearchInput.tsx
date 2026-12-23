'use client';

import { useId, useRef, useEffect, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly placeholder?: string;
  readonly className?: string;
  readonly enableShortcut?: boolean;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Cari berdasarkan judul, penulis, atau ISBN...',
  className = '',
  enableShortcut = true,
}: Readonly<SearchInputProps>) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!enableShortcut) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableShortcut]);

  const handleInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      onChange('');
      inputRef.current?.blur();
    }
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search
        className="absolute left-3 w-4 h-4 text-muted pointer-events-none"
        aria-hidden="true"
      />
      <input
        id={inputId}
        name={inputId}
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleInputKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full h-11 sm:h-10 pl-9 pr-12 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors duration-150 shadow-2xs"
      />

      <div className="absolute right-1.5 flex items-center">
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-surface-secondary transition-colors cursor-pointer"
            title="Bersihkan pencarian (Esc)"
            aria-label="Bersihkan pencarian"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          enableShortcut && (
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              className="hidden sm:inline-flex items-center justify-center min-w-6 min-h-6 px-1.5 text-xs text-muted font-mono bg-surface-secondary border border-border rounded-md cursor-pointer select-none"
              title="Tekan tombol '/' untuk mencari cepat"
              aria-label="Fokus ke kolom pencarian"
            >
              <kbd>/</kbd>
            </button>
          )
        )}
      </div>
    </div>
  );
}
