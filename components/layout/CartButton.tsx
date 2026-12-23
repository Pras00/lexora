'use client';

import Link from 'next/link';
import { BookmarkCheck } from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';
import { useMounted } from '@/lib/hooks/use-mounted';

export function CartButton() {
  const items = useCartStore((state) => state.items);
  const mounted = useMounted();

  const count = mounted ? items.length : 0;

  return (
    <Link
      href="/requests/new"
      className="relative flex items-center justify-center w-9 h-9 rounded-xl border border-border bg-surface text-foreground hover:bg-surface-secondary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      title="Keranjang Pengajuan Buku"
      aria-label={`Keranjang pengajuan buku (${count} buku)`}
    >
      <BookmarkCheck className="w-4 h-4 text-foreground" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-4 h-4 px-1 text-xs font-bold text-white bg-primary rounded-full tabular-nums">
          {count}
        </span>
      )}
    </Link>
  );
}
