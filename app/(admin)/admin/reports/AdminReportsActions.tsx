'use client';

import { Download, Printer } from 'lucide-react';

interface CategoryDistributionRow {
  readonly name: string;
  readonly bookCount: number;
  readonly totalStock: number;
}

interface AdminReportsActionsProps {
  readonly rows: ReadonlyArray<CategoryDistributionRow>;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function AdminReportsActions({
  rows,
}: Readonly<AdminReportsActionsProps>) {
  const handleExportCsv = () => {
    const header = ['Kategori', 'Jumlah Judul', 'Total Stok Fisik'];
    const lines = rows.map((row) =>
      [row.name, row.bookCount, row.totalStock].map(escapeCsvCell).join(',')
    );
    const csv = [header.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `lexora-laporan-kategori-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button
        type="button"
        onClick={handleExportCsv}
        className="inline-flex items-center gap-1.5 min-h-10 px-4 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-semibold text-foreground transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4 text-primary dark:text-accent" aria-hidden="true" />
        <span>Ekspor CSV</span>
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 min-h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors cursor-pointer"
      >
        <Printer className="w-4 h-4" aria-hidden="true" />
        <span>Cetak</span>
      </button>
    </div>
  );
}
