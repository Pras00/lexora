import type { Metadata } from 'next';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Coins,
  TrendingUp,
} from 'lucide-react';
import { queryRows, sql } from '@/lib/db/neon';
import { markOverdueLoans } from '@/lib/services/circulation';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import { formatCurrency } from '@/lib/utils';
import { AdminReportsActions } from './AdminReportsActions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Laporan Sirkulasi — Admin Lexora',
};

interface CategoryBreakdownRow {
  name: string;
  book_count: number;
  total_stock: number;
}

export default async function AdminReportsPage() {
  let totalLoans = 0;
  let totalReturned = 0;
  let totalOverdue = 0;
  let totalFineCollected = 0;
  let totalFineOutstanding = 0;
  let categoryBreakdown: CategoryBreakdownRow[] = [];

  try {
    if (process.env.DATABASE_URL) {
      await markOverdueLoans();
    }

    const [loanStats, fineStats, categoriesData] = await Promise.all([
      sql`
        SELECT
          COUNT(*)::int AS total_loans,
          COUNT(CASE WHEN status = 'returned' THEN 1 END)::int AS total_returned,
          COUNT(CASE WHEN status = 'overdue' THEN 1 END)::int AS total_overdue
        FROM public.loan_items
      `,
      sql`
        SELECT
          COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0)::int AS total_fine_collected,
          COALESCE(SUM(CASE WHEN status = 'unpaid' THEN amount ELSE 0 END), 0)::int AS total_fine_outstanding
        FROM public.fines
      `,
      queryRows<CategoryBreakdownRow>`
        SELECT
          c.name,
          COUNT(b.id)::int AS book_count,
          COALESCE(SUM(b.total_stock), 0)::int AS total_stock
        FROM public.categories c
        LEFT JOIN public.books b ON b.category_id = c.id
        GROUP BY c.id, c.name
        ORDER BY total_stock DESC, c.name ASC
      `,
    ]);

    if (loanStats[0]) {
      totalLoans = Number(loanStats[0].total_loans) || 0;
      totalReturned = Number(loanStats[0].total_returned) || 0;
      totalOverdue = Number(loanStats[0].total_overdue) || 0;
    }

    if (fineStats[0]) {
      totalFineCollected = Number(fineStats[0].total_fine_collected) || 0;
      totalFineOutstanding = Number(fineStats[0].total_fine_outstanding) || 0;
    }

    categoryBreakdown = categoriesData;
  } catch (err) {
    console.warn('Error fetching reports data from NeonDB:', err);
  }

  const returnRateLabel =
    totalLoans > 0 ? `${Math.round((totalReturned / totalLoans) * 100)}%` : '—';
  const maxStock = Math.max(
    1,
    ...categoryBreakdown.map((item) => Number(item.total_stock) || 0)
  );
  const exportRows = categoryBreakdown.map((item) => ({
    name: item.name,
    bookCount: Number(item.book_count) || 0,
    totalStock: Number(item.total_stock) || 0,
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Laporan"
        description="Rekap sirkulasi peminjaman, denda perpustakaan, dan distribusi stok koleksi per kategori."
        action={<AdminReportsActions rows={exportRows} />}
      />

      {/* Statistik Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-4">
        <StatCard
          title="Total transaksi buku"
          value={totalLoans}
          unit="eks."
          description="Akumulasi buku yang pernah dipinjam"
          icon={TrendingUp}
          variant="primary"
        />
        <StatCard
          title="Tingkat pengembalian"
          value={returnRateLabel}
          description={
            totalLoans > 0
              ? `${totalReturned} buku kembali utuh`
              : 'Belum ada transaksi tercatat'
          }
          icon={CheckCircle}
          variant={totalLoans > 0 ? 'emerald' : 'default'}
        />
        <StatCard
          title="Buku terlambat"
          value={totalOverdue}
          unit="eks."
          description="Sedang melewati jatuh tempo"
          icon={Clock}
          variant={totalOverdue > 0 ? 'rose' : 'default'}
          highlight={totalOverdue > 0}
        />
        <StatCard
          title="Denda terkumpul"
          value={formatCurrency(totalFineCollected)}
          description="Kas denda yang telah lunas"
          icon={Coins}
          variant="emerald"
        />
        <StatCard
          title="Piutang denda"
          value={formatCurrency(totalFineOutstanding)}
          description="Tagihan aktif belum dilunasi"
          icon={AlertTriangle}
          variant={totalFineOutstanding > 0 ? 'rose' : 'default'}
          highlight={totalFineOutstanding > 0}
        />
      </div>

      {/* Distribusi Stok per Kategori */}
      <section className="p-6 rounded-2xl border border-border bg-surface shadow-xs space-y-5">
        <div>
          <h2 className="text-base font-bold text-foreground">
            Distribusi stok per kategori
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Proporsi judul dan total eksemplar fisik yang terdaftar di perpustakaan.
          </p>
        </div>

        <div className="space-y-3.5">
          {categoryBreakdown.map((item) => {
            const stock = Number(item.total_stock) || 0;
            const widthPct = Math.round((stock / maxStock) * 100);
            return (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-foreground truncate">
                    {item.name}
                  </span>
                  <span className="text-muted tabular-nums shrink-0">
                    <strong className="text-foreground font-semibold">
                      {stock} eks.
                    </strong>{' '}
                    · {item.book_count} judul
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${Math.max(stock > 0 ? 3 : 0, widthPct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pedoman Sirkulasi Dinamis dari CIRCULATION_RULES */}
      <section className="p-6 rounded-2xl border border-border bg-surface shadow-xs space-y-4">
        <h2 className="font-bold text-base text-foreground">
          Pedoman sirkulasi Lexora
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-muted leading-relaxed">
          <div className="p-4 rounded-xl bg-surface-secondary/60 border border-border">
            <h3 className="font-semibold text-foreground mb-1">Durasi peminjaman</h3>
            <p>
              {CIRCULATION_RULES.LOAN_DURATION_DAYS} hari kalender, maksimal{' '}
              {CIRCULATION_RULES.MAX_EXTENSIONS}x perpanjangan (+
              {CIRCULATION_RULES.EXTENSION_DAYS} hari) bila tidak ada antrean.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-surface-secondary/60 border border-border">
            <h3 className="font-semibold text-foreground mb-1">Ketepatan ambil</h3>
            <p>
              Batas ambil {CIRCULATION_RULES.PICKUP_WORKING_DAYS} hari kerja.
              No-show {CIRCULATION_RULES.MAX_NO_SHOW_BEFORE_SUSPEND}x memicu
              suspensi {CIRCULATION_RULES.SUSPENSION_DAYS} hari.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-surface-secondary/60 border border-border">
            <h3 className="font-semibold text-foreground mb-1">Tarif denda harian</h3>
            <p>
              {formatCurrency(CIRCULATION_RULES.DAILY_FINE_RATE)} / buku / hari,
              dihitung H+1 setelah tanggal jatuh tempo berakhir.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
