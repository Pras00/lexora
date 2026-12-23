'use client';

import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import Image from 'next/image';
import QRCode from 'react-qr-code';
import { LexoraMark } from '@/components/shared/LexoraLogo';

const COMPANION_COVERS = [
  { title: 'Bumi Manusia', src: '/covers/bumi-manusia.jpg', styleClass: '-rotate-12 -translate-y-2' },
  { title: 'Laut Bercerita', src: '/covers/laut-bercerita.jpg', styleClass: 'rotate-8 translate-y-2' },
] as const;

export function AuthMemberCardPreview() {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 9).toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform =
      'perspective(900px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <div className="relative flex items-center justify-between gap-6 w-full py-2">
      {/* Kartu Anggota Digital dengan pointer-tilt */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative z-10 w-full max-w-[400px]"
      >
        <div
          ref={cardRef}
          className="relative rounded-2xl bg-lib-ink text-lib-paper p-5 xl:p-6 border border-white/16 shadow-[0_28px_60px_-20px_rgba(4,5,18,0.75)] transition-transform duration-200 ease-out will-change-transform overflow-hidden"
        >
          {/* Pita pembatas buku emas khas Lexora */}
          <div
            aria-hidden="true"
            className="absolute top-0 right-7 w-4 h-8 bg-lib-gold rounded-b-sm shadow-sm"
          />

          <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/14">
            <div className="flex items-center gap-3 min-w-0">
              <LexoraMark variant="inverted" className="w-9 h-9" />
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-wide text-white">
                  Kartu Anggota Lexora
                </p>
                <p className="text-xs text-white/68 truncate">
                  Aktif otomatis setelah mendaftar
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-5">
            <div className="w-20 h-20 rounded-xl bg-white p-2 shrink-0 shadow-sm">
              <QRCode
                value="LEXORA-MEMBER-PREVIEW"
                size={64}
                style={{ width: '100%', height: '100%' }}
              />
            </div>

            <div className="min-w-0 space-y-1.5">
              <p className="text-xs font-semibold text-lib-gold">
                Nomor anggota
              </p>
              <p className="lib-index-label text-xl font-bold text-white tracking-wider">
                LX-XXXX
              </p>
              <p className="text-xs text-white/75 leading-snug">
                Akses 500+ koleksi fisik · Gratis Rp 0
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/12 flex items-center justify-between text-[11px] text-white/65">
            <span>Kuota 5 buku · 14 hari</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              Siap digunakan
            </span>
          </div>
        </div>
      </div>

      {/* Pasangan Sampul Buku Nyata untuk menyeimbangkan bidang 55% di layar lebar */}
      <div
        aria-hidden="true"
        className="hidden xl:flex relative shrink-0 items-center justify-center w-52 h-56 pr-2"
      >
        {COMPANION_COVERS.map((book, idx) => (
          <div
            key={book.title}
            className={`absolute w-32 aspect-2/3 rounded-xl overflow-hidden bg-lib-ink shadow-[0_22px_45px_-14px_rgba(4,5,18,0.8)] ring-1 ring-white/18 ${
              idx === 0 ? 'left-0 z-10' : 'right-0 z-20'
            } ${book.styleClass}`}
          >
            <Image
              src={book.src}
              alt=""
              fill
              sizes="128px"
              className="object-cover"
            />
            <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
