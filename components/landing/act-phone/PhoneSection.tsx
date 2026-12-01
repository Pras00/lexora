'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import QRCode from 'react-qr-code';
import {
  CheckCircle2,
  Clock,
  MapPin,
  RotateCcw,
  ScanLine,
  Search,
  ShoppingBag,
  TicketCheck,
} from 'lucide-react';
import { useStage } from '@/hooks/use-stage';
import { scrollEngine } from '@/lib/scroll/engine';
import { getPhoneStep, phoneChoreography } from './choreography';

const STEPS = [
  {
    idx: 0,
    num: '01',
    shortLabel: 'Cek Stok Rak',
    title: 'Cari judul dan lihat stok rak aslinya.',
    desc: 'Ketik judul atau penulis favoritmu. Lexora langsung menampilkan lokasi rak dan jumlah buku fisik yang siap dipinjam saat itu juga.',
    jumpProgress: 0.2,
  },
  {
    idx: 1,
    num: '02',
    shortLabel: 'Reservasi 1 Klik',
    title: 'Masukkan hingga 3 buku ke keranjang pinjam.',
    desc: 'Pilih durasi baca sampai 14 hari tanpa biaya reservasi. Kirim permintaan langsung dari ponselmu kapan saja.',
    jumpProgress: 0.46,
  },
  {
    idx: 2,
    num: '03',
    shortLabel: 'Disiapkan Petugas',
    title: 'Petugas menyiapkan buku fisik di loket.',
    desc: 'Begitu permintaanmu disetujui, petugas mengambilkan bukunya dari rak dan menyimpannya khusus untukmu di meja pengambilan.',
    jumpProgress: 0.69,
  },
  {
    idx: 3,
    num: '04',
    shortLabel: 'Pindai QR di Loket',
    title: 'Tunjukkan QR Pass, selesai dalam 3 detik.',
    desc: 'Datang ke loket sirkulasi, tunjukkan kode QR di ponselmu, dan bawa pulang buku fisikmu tanpa antre tulis tangan.',
    jumpProgress: 0.92,
  },
];

export function PhoneSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'verified'>(
    'idle'
  );
  const lastStepRef = useRef(0);

  const handleProgress = useCallback((p: number) => {
    const next = getPhoneStep(p);
    if (next !== lastStepRef.current) {
      lastStepRef.current = next;
      setActiveStep(next);
    }
  }, []);

  const sectionRef = useStage<HTMLElement>({
    id: 'phone',
    surface: 'dark',
    damping: 14,
    choreography: phoneChoreography,
    onProgress: handleProgress,
  });

  const current = STEPS[activeStep];

  const handleSimulateScan = () => {
    if (scanState === 'scanning') return;
    setScanState('scanning');
    window.setTimeout(() => {
      setScanState('verified');
    }, 1050);
  };

  return (
    <section
      ref={sectionRef}
      id="section-phone"
      className="runway-phone relative z-30 bg-lib-cobalt text-lib-paper"
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden pt-20 sm:pt-24 pb-4 sm:pb-7 flex flex-col justify-between">
        {/* Top Progress Pill Header */}
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 shrink-0">
          <div className="flex items-center justify-between pb-2.5 border-b border-white/20 relative">
            <span className="lib-index-label text-xs font-bold text-lib-gold">
              03 / DARI PONSEL KE LOKET
            </span>
            <span className="lib-index-label text-xs text-white/80 font-bold">
              LANGKAH {current.num} / 04
            </span>
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-0.5 bg-lib-gold"
              style={{ width: 'var(--ph-bar, 0%)' }}
            />
          </div>
        </div>

        {/* Balanced 3-Column Stage: Big Step Title | Large Pinned Member Phone | Morphing Tactile Physical Card */}
        <div className="phone-stage-wrap max-w-7xl mx-auto w-full px-5 sm:px-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-center min-h-0">
          {/* Left Copy Column */}
          <div className="lg:col-span-4 flex flex-col justify-center">
            <span className="lib-index-label text-xs font-bold text-lib-gold hidden sm:inline-block">
              LANGKAH {current.num}
            </span>
            <h2 className="lib-display-act text-white mt-0.5 sm:mt-2">
              {current.title}
            </h2>
            <p className="text-xs sm:text-sm lg:text-base text-white/85 leading-relaxed mt-2 sm:mt-3 max-w-md">
              {current.desc}
            </p>
          </div>

          {/* Center Focal Subject: Large Pinned Lexora Member Smartphone */}
          <div className="lg:col-span-4 flex justify-center items-center">
            <div className="phone-device-shell w-68 sm:w-76 rounded-4xl bg-lib-ink border-2 border-white/25 p-2.5 shadow-2xl">
              <div className="mx-auto w-16 h-1.5 rounded-full bg-white/20 mb-2" />

              <div className="relative h-64 sm:h-92 lg:h-100 w-full rounded-3xl overflow-hidden bg-lib-paper text-lib-ink">
                <div
                  className="phone-screen-reel h-full w-full transition-transform duration-500 ease-out"
                  style={{ height: '400%' }}
                >
                  {/* Screen 01: Cek Stok Rak */}
                  <div className="h-1/4 p-4 flex flex-col justify-between bg-lib-paper">
                    <div>
                      <p className="lib-index-label text-xs font-bold text-lib-cobalt">
                        KATALOG LEXORA
                      </p>
                      <div className="mt-2 h-9 px-3 rounded-xl bg-lib-page border border-lib-line flex items-center gap-2 text-xs text-lib-muted">
                        <Search className="w-3.5 h-3.5 text-lib-cobalt" />
                        <span>Laskar Pelangi...</span>
                      </div>

                      <div className="mt-3 p-2.5 rounded-2xl bg-lib-page border border-lib-line flex items-center gap-3 shadow-xs">
                        <div className="relative w-12 h-16 rounded-lg overflow-hidden shrink-0 bg-lib-stone">
                          <Image
                            src="/covers/laskar-pelangi.jpg"
                            alt="Laskar Pelangi"
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-lib-ink truncate">
                            Laskar Pelangi
                          </p>
                          <p className="text-xs text-lib-muted truncate">
                            Andrea Hirata
                          </p>
                          <span className="lib-index-label inline-flex items-center gap-1 mt-1 text-xs font-bold text-lib-sage">
                            <MapPin className="w-3 h-3" />
                            RAK C-04 · 5 siap
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-lib-sage-soft px-3 py-2 text-xs font-bold text-lib-sage text-center">
                      Tersedia langsung di rak fisik
                    </div>
                  </div>

                  {/* Screen 02: Keranjang Reservasi */}
                  <div className="h-1/4 p-4 flex flex-col justify-between bg-lib-paper">
                    <div>
                      <div className="flex items-center justify-between">
                        <p className="lib-index-label text-xs font-bold text-lib-vermilion">
                          KERANJANG PINJAM
                        </p>
                        <ShoppingBag className="w-4 h-4 text-lib-vermilion" />
                      </div>

                      <div className="mt-3 space-y-2">
                        <div className="p-2.5 rounded-xl bg-lib-page border border-lib-line flex items-center justify-between text-xs">
                          <span className="font-bold text-lib-ink truncate">
                            Laskar Pelangi
                          </span>
                          <span className="lib-index-label text-lib-cobalt font-bold shrink-0">
                            C-04
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-lib-page border border-lib-line flex items-center justify-between text-xs">
                          <span className="font-bold text-lib-ink truncate">
                            Harry Potter
                          </span>
                          <span className="lib-index-label text-lib-cobalt font-bold shrink-0">
                            F-01
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-dashed border-lib-line flex items-center justify-between text-xs">
                        <span className="text-lib-muted">Durasi / Biaya</span>
                        <span className="font-bold text-lib-ink tabular">
                          14 Hari · Rp 0
                        </span>
                      </div>
                    </div>

                    <div className="h-9 rounded-full bg-lib-ink text-lib-paper text-xs font-bold flex items-center justify-center">
                      Kirim Reservasi (2 Buku)
                    </div>
                  </div>

                  {/* Screen 03: Disetujui Petugas */}
                  <div className="h-1/4 p-4 flex flex-col justify-between bg-lib-paper">
                    <div>
                      <p className="lib-index-label text-xs font-bold text-lib-sage">
                        STATUS PERMOHONAN
                      </p>
                      <div className="mt-3 p-3.5 rounded-2xl bg-lib-sage-soft border border-lib-sage/30">
                        <div className="flex items-center gap-2 text-lib-sage font-bold text-xs">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Disetujui Petugas</span>
                        </div>
                        <p className="text-xs text-lib-ink mt-1.5 leading-relaxed">
                          2 buku fisik sudah disiapkan dan menunggumu di Loket Sirkulasi Utama.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-lib-muted">
                        <span>Kode Ambil</span>
                        <span className="lib-index-label font-bold text-lib-ink">
                          LX-2026-9812
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-lib-muted">
                        <span>Jam Loket</span>
                        <span className="font-bold text-lib-ink tabular">
                          08.00–16.30 WIB
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Screen 04: Interactive QR Pickup Pass */}
                  <div className="h-1/4 p-4 flex flex-col justify-between bg-lib-paper">
                    <div className="flex items-center justify-between">
                      <span className="lib-index-label text-xs font-bold text-lib-ink">
                        QR PICKUP PASS
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          scanState === 'verified'
                            ? 'bg-lib-sage text-white'
                            : 'bg-lib-vermilion-soft text-lib-vermilion'
                        }`}
                      >
                        {scanState === 'verified' ? 'Diserahkan' : 'Aktif'}
                      </span>
                    </div>

                    <div className="my-auto flex flex-col items-center">
                      <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-white p-2.5 border border-lib-line shadow-xs overflow-hidden">
                        <QRCode
                          value="LEXORA-PASS-2026-9812"
                          size={108}
                          style={{ width: '100%', height: '100%' }}
                        />
                        {scanState === 'scanning' && (
                          <div className="animate-scan-beam absolute top-2 inset-x-1 h-1 rounded-full bg-lib-sage shadow-md" />
                        )}
                      </div>
                      <p className="lib-index-label text-xs font-bold text-lib-ink mt-2">
                        LX-2026-9812
                      </p>
                    </div>

                    {scanState !== 'verified' ? (
                      <button
                        type="button"
                        onClick={handleSimulateScan}
                        disabled={scanState === 'scanning'}
                        className="h-9 w-full rounded-full bg-lib-cobalt text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-lib-cobalt-bright transition-colors cursor-pointer disabled:opacity-70"
                      >
                        <ScanLine className="w-3.5 h-3.5" />
                        <span>
                          {scanState === 'scanning'
                            ? 'Memindai...'
                            : 'Simulasikan pindai'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setScanState('idle')}
                        className="h-9 w-full rounded-full bg-lib-sage text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Selesai 3 detik · Ulangi</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Desktop): Rich Tactile Physical Artifact Card Morphing Per Step */}
          <div className="hidden lg:flex lg:col-span-4 flex-col justify-center">
            <div className="rounded-3xl bg-lib-paper text-lib-ink p-6 shadow-2xl border-2 border-white/80 rotate-1 transition-transform duration-300 hover:rotate-0">
              {activeStep === 0 && (
                <div>
                  <span className="lib-index-label text-xs font-bold text-lib-vermilion">
                    LABEL RAK FISIK
                  </span>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="book-cover-frame relative w-20 rounded-xl overflow-hidden shadow-md shrink-0 bg-lib-stone">
                      <Image
                        src="/covers/laskar-pelangi.jpg"
                        alt="Laskar Pelangi"
                        fill
                        sizes="90px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-lg font-extrabold text-lib-ink leading-tight">
                        Laskar Pelangi
                      </p>
                      <p className="text-xs text-lib-muted mt-0.5">
                        Andrea Hirata
                      </p>
                      <p className="lib-index-label text-xs font-bold text-lib-sage mt-2.5 bg-lib-sage-soft px-2.5 py-1 rounded-full inline-block">
                        RAK C-04 · 5/5 SIAP
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-lib-muted mt-4 pt-3 border-t border-lib-line">
                    Kamu tidak perlu lagi datang jauh-jauh hanya untuk mendapati rak bukunya kosong.
                  </p>
                </div>
              )}

              {activeStep === 1 && (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="lib-index-label text-xs font-bold text-lib-cobalt">
                      TIKET RESERVASI MANDIRI
                    </span>
                    <TicketCheck className="w-5 h-5 text-lib-cobalt" />
                  </div>
                  <p className="text-3xl font-extrabold text-lib-ink mt-3 tabular">
                    Rp 0 · 14 Hari
                  </p>
                  <p className="text-sm text-lib-muted mt-1">
                    Pinjam hingga 3 buku sekaligus tanpa biaya reservasi dan tanpa mengisi formulir kertas.
                  </p>
                  <div className="mt-4 pt-3 border-t border-dashed border-lib-line flex items-center justify-between text-xs font-bold text-lib-ink">
                    <span>Perpanjangan mandiri</span>
                    <span className="text-lib-sage">1 Klik di Dashboard</span>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="lib-index-label text-xs font-bold text-lib-sage">
                      SLIP LOKET SIRKULASI
                    </span>
                    <Clock className="w-5 h-5 text-lib-sage" />
                  </div>
                  <p className="text-2xl font-extrabold text-lib-ink mt-3 leading-snug">
                    Bukumu sudah ditaruh di meja pengambilan.
                  </p>
                  <p className="text-sm text-lib-muted mt-2">
                    Datang kapan saja sesuai jam operasional loket — Senin hingga Jumat, 08.00–16.30 WIB.
                  </p>
                </div>
              )}

              {activeStep === 3 && (
                <div>
                  <span className="lib-index-label text-xs font-bold text-lib-vermilion">
                    SERAH-TERIMA 3 DETIK
                  </span>
                  <p className="text-2xl font-extrabold text-lib-ink mt-2 leading-snug">
                    {scanState === 'verified'
                      ? 'Buku berhasil diserahkan! Selamat membaca.'
                      : 'Coba rasakan cepatnya pindai QR di loket.'}
                  </p>
                  <p className="text-sm text-lib-muted mt-2">
                    Petugas memindai kode di ponselmu sekali, dan buku fisik langsung jadi teman bacamu selama 14 hari.
                  </p>
                  <button
                    type="button"
                    onClick={
                      scanState === 'verified'
                        ? () => setScanState('idle')
                        : handleSimulateScan
                    }
                    className="mt-5 h-11 px-5 w-full rounded-full bg-lib-gold text-lib-ink text-sm font-extrabold inline-flex items-center justify-center gap-2 hover:bg-lib-ink hover:text-lib-paper transition-colors cursor-pointer"
                  >
                    {scanState === 'verified' ? (
                      <>
                        <RotateCcw className="w-4 h-4" />
                        <span>Ulangi simulasi pindai</span>
                      </>
                    ) : (
                      <>
                        <ScanLine className="w-4 h-4" />
                        <span>Coba pindai QR sekarang</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Snapa-Inspired Expanding Circled Stepper */}
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 shrink-0 flex items-center justify-center gap-2 sm:gap-3 pt-2">
          {STEPS.map((st) => {
            const isActive = activeStep === st.idx;
            return (
              <button
                key={st.num}
                type="button"
                onClick={() =>
                  scrollEngine.scrollToStage('phone', st.jumpProgress)
                }
                className={`h-10 rounded-full border transition-all duration-300 inline-flex items-center justify-center gap-2 cursor-pointer ${
                  isActive
                    ? 'px-4.5 bg-lib-gold text-lib-ink border-lib-gold font-extrabold shadow-md'
                    : 'w-10 bg-white/10 text-white border-white/25 hover:bg-white/20'
                }`}
              >
                <span className="lib-index-label text-xs font-bold">
                  {st.num}
                </span>
                {isActive && (
                  <span className="text-xs sm:text-sm whitespace-nowrap">
                    {st.shortLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
