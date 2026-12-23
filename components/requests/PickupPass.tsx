'use client';

import QRCode from 'react-qr-code';
import { Clock, ShieldCheck, AlertCircle } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { useMounted } from '@/lib/hooks/use-mounted';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LexoraMark } from '@/components/shared/LexoraLogo';

interface PickupPassProps {
  readonly pass: {
    pickup_code: string;
    status: string;
    expires_at: string;
  };
  readonly requestNumber: string;
}

export function PickupPass({
  pass,
  requestNumber,
}: Readonly<PickupPassProps>) {
  const mounted = useMounted();
  const isExpired = mounted ? new Date(pass.expires_at) < new Date() : false;
  const isActive = pass.status === 'active' && !isExpired;
  const badgeStatus = isActive
    ? 'approved'
    : pass.status === 'active' && isExpired
      ? 'expired'
      : pass.status;

  return (
    <div
      className={`rounded-2xl border-2 bg-surface p-5 sm:p-6 shadow-xs overflow-hidden relative ${
        isActive ? 'border-primary/30' : 'border-border'
      }`}
    >
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <LexoraMark className="w-9 h-9 shrink-0" />
          <div>
            <span className="text-xs font-semibold text-primary dark:text-indigo-300 uppercase tracking-wider">
              Kartu Pengambilan (Pickup Pass)
            </span>
            <h3 className="text-lg font-bold text-foreground mt-0.5 tabular-nums">
              {requestNumber}
            </h3>
          </div>
        </div>
        <StatusBadge status={badgeStatus} />
      </div>

      {/* QR Code & Kode Manual */}
      <div className="flex flex-col sm:flex-row items-center gap-6 my-6 justify-center">
        <div
          className={`p-3 bg-white rounded-xl shadow-xs border border-border transition-opacity ${
            isActive ? '' : 'opacity-30 grayscale select-none'
          }`}
          aria-hidden={!isActive}
        >
          <QRCode
            value={pass.pickup_code}
            size={140}
            style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
            viewBox="0 0 256 256"
          />
        </div>

        <div className="text-center sm:text-left">
          <p className="text-xs text-muted font-medium">KODE PENGAMBILAN:</p>
          <p
            className={`text-2xl sm:text-3xl font-mono font-extrabold tracking-wider my-1 ${
              isActive
                ? 'text-primary dark:text-indigo-300'
                : 'text-muted line-through'
            }`}
          >
            {pass.pickup_code}
          </p>
          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-muted mt-2">
            <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
            <span>Batas Ambil: {formatDateTime(pass.expires_at)} WIB</span>
          </div>
        </div>
      </div>

      {/* Petunjuk Penggunaan */}
      {isActive ? (
        <div className="p-3.5 rounded-xl bg-surface-secondary border border-border flex items-start gap-3 text-xs text-foreground leading-relaxed">
          <ShieldCheck
            className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p>
            Tunjukkan kode QR atau kode pengambilan di atas kepada pustakawan di meja sirkulasi fisik perpustakaan sebelum batas waktu berakhir.
          </p>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Tiket pengambilan ini sudah tidak aktif atau telah melewati batas waktu pengambilan. Silakan ajukan peminjaman kembali bila masih membutuhkan buku ini.
          </p>
        </div>
      )}
    </div>
  );
}
