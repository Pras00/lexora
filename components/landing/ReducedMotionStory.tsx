'use client';

import Image from 'next/image';
import Link from 'next/link';
import QRCode from 'react-qr-code';
import { BookOpen } from 'lucide-react';
import { CollectorBookCover } from './CollectorBookCover';
import { MembershipCloseSection } from './act-membership/MembershipCloseSection';
import type { ShelfBook } from './types';

interface ReducedMotionStoryProps {
  books: ShelfBook[];
  isAuthenticated: boolean;
  userRole: string;
}

export function ReducedMotionStory({
  books,
  isAuthenticated,
  userRole,
}: Readonly<ReducedMotionStoryProps>) {
  return (
    <main className="landing-root bg-lib-paper text-lib-ink pt-16">
      {/* Static Opening */}
      <section
        id="section-opening"
        className="bg-lib-paper text-lib-ink px-5 sm:px-8 py-16 sm:py-24 border-b border-lib-line"
      >
        <div className="max-w-5xl mx-auto">
          <h1 className="lib-display-giant text-lib-ink">
            Buka dunia <span className="text-lib-cobalt">lewat buku.</span>
          </h1>
          <p className="text-base sm:text-lg text-lib-muted mt-5 max-w-xl leading-relaxed">
            Temukan cerita seru dan ilmu baru di rak perpustakaan Lexora. Cek stok aslinya dari ponsel, reservasi gratis, lalu ambil di loket cukup pakai QR Pass.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={isAuthenticated ? '/catalog' : '/register'}
              className="h-11 px-6 inline-flex items-center gap-2 rounded-full bg-lib-ink text-lib-paper text-sm font-bold"
            >
              <BookOpen className="w-4 h-4" />
              <span>{isAuthenticated ? 'Buka Katalog' : 'Daftar Gratis'}</span>
            </Link>
            {!isAuthenticated && (
              <Link
                href="/login"
                className="h-11 px-6 inline-flex items-center gap-2 rounded-full border border-lib-ink text-lib-ink text-sm font-bold"
              >
                <span>Masuk</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Static Manifesto */}
      <section
        id="section-manifesto"
        className="bg-lib-paper px-5 sm:px-8 py-16 border-b border-lib-line"
      >
        <div className="max-w-4xl mx-auto">
          <p className="lib-index-label text-xs font-bold text-lib-vermilion mb-3">
            01 / KENAPA LEXORA HADIR
          </p>
          <p className="lib-manifesto-text text-lib-ink">
            Pernah jauh-jauh ke perpustakaan, eh buku yang dicari sedang dipinjam orang lain? Di Lexora, isi rak terlihat langsung dari ponselmu. Pilih hingga 5 buku, reservasi dalam satu klik, lalu ambil di loket cukup dengan QR Pass.
          </p>
        </div>
      </section>

      {/* Static Reading Room Banner */}
      <section id="section-room" className="relative bg-lib-ink text-lib-paper">
        <div className="relative h-72 sm:h-96 w-full overflow-hidden">
          <Image
            src="/landing/lexora-reading-room.jpg"
            alt="Ruang Baca Perpustakaan Lexora"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-lib-ink/45 flex items-center justify-center px-5 text-center">
            <h2 className="lib-display-act text-white max-w-2xl">
              Selamat datang di Ruang Baca Lexora.
            </h2>
          </div>
        </div>
      </section>

      {/* Static Shelf */}
      <section id="section-shelf" className="bg-lib-page px-5 sm:px-8 py-16">
        <div className="max-w-7xl mx-auto">
          <p className="lib-index-label text-xs font-bold text-lib-vermilion mb-2">
            02 / RAK KOLEKSI
          </p>
          <h2 className="lib-display-act text-lib-ink">
            Koleksi fisik yang siap dibawa pulang.
          </h2>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-5">
            {books.slice(0, 8).map((book) => (
              <div
                key={book.id}
                className="rounded-2xl border border-lib-line bg-lib-paper p-3"
              >
                <div className="book-cover-frame relative w-full rounded-xl overflow-hidden bg-lib-stone">
                  <CollectorBookCover
                    artKey={book.artKey}
                    title={book.title}
                    author={book.author}
                  />
                </div>
                <p className="lib-index-label text-xs font-bold text-lib-cobalt mt-2.5">
                  {book.shelfCode} · {book.availableStock}/{book.totalStock} eks
                </p>
                <p className="text-sm font-bold text-lib-ink truncate mt-0.5">
                  {book.title}
                </p>
                <p className="text-xs text-lib-muted truncate">{book.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Static Steps & QR */}
      <section
        id="section-phone"
        className="bg-lib-ink text-lib-paper px-5 sm:px-8 py-16"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-4">
            <p className="lib-index-label text-xs font-bold text-lib-gold">
              03 / DARI PONSEL KE LOKET
            </p>
            <h2 className="lib-display-act text-lib-paper">
              Empat langkah ringan membawa pulang buku.
            </h2>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                '01. Cek stok rak secara langsung di katalog.',
                '02. Reservasi hingga 5 buku (14 hari, Rp 0).',
                '03. Petugas menyiapkan buku fisik di loket.',
                '04. Pindai QR Pickup Pass, selesai dalam 3 detik.',
              ].map((line) => (
                <li
                  key={line}
                  className="p-4 rounded-2xl bg-lib-ink-soft border border-lib-line-dark text-sm text-lib-paper/90"
                >
                  {line}
                </li>
              ))}
            </ol>
          </div>
          <div className="md:col-span-4 flex justify-center">
            <div className="rounded-3xl bg-white p-5">
              <QRCode value="LEXORA-PASS-2026-9812" size={136} />
            </div>
          </div>
        </div>
      </section>

      <MembershipCloseSection
        isAuthenticated={isAuthenticated}
        userRole={userRole}
      />
    </main>
  );
}
