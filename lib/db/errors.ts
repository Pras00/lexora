export function toSafeActionError(
  err: unknown,
  fallbackMessage: string,
  context?: string
): string {
  if (context) {
    console.error(`[Lexora] ${context}:`, err);
  } else {
    console.error('[Lexora] Server error:', err);
  }

  if (err && typeof err === 'object' && 'code' in err) {
    const rawCode = (err as { code?: unknown }).code;
    const code = typeof rawCode === 'string' ? rawCode : '';
    switch (code) {
      case '23505':
        return 'Data dengan nilai unik tersebut sudah terdaftar di sistem.';
      case '23503':
        return 'Data masih terhubung dengan catatan lain dan tidak dapat diubah/dihapus.';
      case '22P02':
        return 'Format parameter atau ID yang dikirim tidak valid.';
      case '23514':
        return 'Nilai input melanggar batas aturan sistem.';
      default:
        break;
    }
  }

  return fallbackMessage;
}
