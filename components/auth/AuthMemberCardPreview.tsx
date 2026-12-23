'use client';

import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import QRCode from 'react-qr-code';
import { LexoraMark } from '@/components/shared/LexoraLogo';

export function AuthMemberCardPreview() {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-ny * 9).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform =
      'perspective(900px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="max-w-sm py-1"
    >
      <div
        ref={cardRef}
        className="relative rounded-2xl bg-lib-ink text-lib-paper p-5 border border-white/15 shadow-2xl transition-transform duration-200 ease-out will-change-transform overflow-hidden"
      >
        {/* Pita pembatas buku emas khas Lexora */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-6 w-4 h-7 bg-lib-gold rounded-b-sm"
        />

        <div className="flex items-center gap-3 pb-3.5 border-b border-white/15">
          <LexoraMark variant="inverted" className="w-8 h-8" />
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wide text-white">
              Kartu Anggota Lexora
            </p>
            <p className="text-[11px] text-white/70 truncate">
              Aktif otomatis setelah mendaftar
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-white p-1.5 shrink-0">
            <QRCode
              value="LEXORA-MEMBER-PREVIEW"
              size={52}
              style={{ width: '100%', height: '100%' }}
            />
          </div>

          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-semibold text-lib-gold">
              Nomor anggota
            </p>
            <p className="lib-index-label text-base font-bold text-white tracking-wider">
              LX-XXXX
            </p>
            <p className="text-xs text-white/75 leading-snug">
              Akses 500+ koleksi fisik
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
