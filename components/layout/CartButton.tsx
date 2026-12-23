'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';
import { useMounted } from '@/lib/hooks/use-mounted';

export function CartButton() {
  const count = useCartStore((state) => state.items.length);
  const mounted = useMounted();
  const displayCount = mounted ? count : 0;

  return (
    <Link
      href="/requests/new"
      className="relative flex items-center justify-center w-11 h-11 lg:w-9 lg:h-9 rounded-xl border border-border bg-surface text-foreground hover:bg-surface-secondary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 shadow-2xs"
      title="Keranjang Pengajuan"
      aria-label={`Keranjang pengajuan (${displayCount} buku)`}
    >
      <ShoppingBag className="w-4 h-4 text-foreground" aria-hidden="true" />
      {displayCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-5 h-5 px-1 text-xs font-bold leading-none text-white bg-primary rounded-full tabular-nums ring-2 ring-surface">
          {displayCount}
        </span>
      )}
    </Link>
  );
}
