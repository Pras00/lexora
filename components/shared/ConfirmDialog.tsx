'use client';

import { useCallback, useEffect, useId, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  readonly isOpen: boolean;
  readonly onClose?: () => void;
  readonly onCancel?: () => void;
  readonly onConfirm: () => void;
  readonly title: string;
  readonly description?: string;
  readonly message?: string;
  readonly confirmLabel?: string;
  readonly confirmText?: string;
  readonly cancelLabel?: string;
  readonly cancelText?: string;
  readonly variant?: 'danger' | 'primary';
  readonly isDestructive?: boolean;
  readonly isLoading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onCancel,
  onConfirm,
  title,
  description,
  message,
  confirmLabel,
  confirmText,
  cancelLabel,
  cancelText,
  variant,
  isDestructive,
  isLoading = false,
}: Readonly<ConfirmDialogProps>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  const handleDismiss = useCallback(() => {
    const dismiss = onClose ?? onCancel;
    dismiss?.();
  }, [onClose, onCancel]);
  const bodyText = description ?? message ?? '';
  const confirmButtonText = confirmLabel ?? confirmText ?? 'Konfirmasi';
  const cancelButtonText = cancelLabel ?? cancelText ?? 'Batal';
  const isDanger = variant ? variant === 'danger' : (isDestructive ?? true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!isLoading) handleDismiss();
      }}
      className="fixed inset-0 z-50 m-0 h-dvh w-screen max-h-none max-w-none border-0 bg-transparent p-4 text-foreground backdrop:bg-black/50 backdrop:backdrop-blur-xs open:flex open:items-center open:justify-center"
    >
      {isOpen && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Tutup dialog"
            disabled={isLoading}
            onClick={handleDismiss}
            className="fixed inset-0 h-full w-full cursor-default"
          />

          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div
                className={`p-3 rounded-xl shrink-0 ${
                  isDanger
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                    : 'bg-primary/10 text-primary'
                }`}
              >
                <AlertTriangle className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <h3
                  id={titleId}
                  className="text-base font-semibold text-foreground"
                >
                  {title}
                </h3>
                <p
                  id={descriptionId}
                  className="text-sm text-muted mt-1.5 leading-relaxed"
                >
                  {bodyText}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                disabled={isLoading}
                aria-label="Tutup dialog"
                className="text-muted hover:text-foreground p-1.5 rounded-lg hover:bg-surface-secondary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleDismiss}
                disabled={isLoading}
                className="h-10 px-4 text-sm font-medium rounded-xl border border-border text-foreground hover:bg-surface-secondary transition-colors cursor-pointer"
              >
                {cancelButtonText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className={`h-10 px-4 text-sm font-semibold rounded-xl text-white transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60 ${
                  isDanger
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-primary hover:bg-primary-hover'
                }`}
              >
                {isLoading ? 'Memproses...' : confirmButtonText}
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
