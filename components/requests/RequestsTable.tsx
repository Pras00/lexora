import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen } from 'lucide-react';
import { DataTableCard, DataTableHeader } from '@/components/shared/DataTable';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { RequestDeadlineBadge } from '@/components/requests/RequestDeadlineBadge';
import { formatDate } from '@/lib/utils';

export interface RequestsTableRow {
  readonly id: string;
  readonly request_number: string;
  readonly requested_at: string;
  readonly expires_at?: string | null;
  readonly pickup_deadline?: string | null;
  readonly status: string;
  readonly user?: {
    readonly full_name?: string | null;
    readonly member_number?: string | null;
  } | null;
  readonly items?: ReadonlyArray<{
    readonly id: string;
    readonly book?: {
      readonly id?: string;
      readonly title?: string | null;
      readonly cover_url?: string | null;
    } | null;
  }> | null;
}

interface RequestsTableProps {
  readonly requests: ReadonlyArray<RequestsTableRow>;
  readonly footer?: ReactNode;
}

export function RequestsTable({
  requests,
  footer,
}: Readonly<RequestsTableProps>) {
  return (
    <DataTableCard footer={footer}>
      <table className="w-full text-sm">
        <DataTableHeader>
          <tr>
            <th className="px-3 py-3 text-left whitespace-nowrap">No.</th>
            <th className="px-3 py-3 text-left">Peminjam</th>
            <th className="px-3 py-3 text-left">Koleksi</th>
            <th className="px-3 py-3 text-left whitespace-nowrap">Waktu</th>
            <th className="px-3 py-3 text-left whitespace-nowrap">Batas</th>
            <th className="px-3 py-3 text-left">Status</th>
            <th className="px-3 py-3 text-right">Aksi</th>
          </tr>
        </DataTableHeader>
        <tbody className="divide-y divide-border/70 text-foreground">
          {requests.map((req) => {
            const bookItems = req.items ?? [];
            const isPending = req.status === 'pending';

            return (
              <tr
                key={req.id}
                className="hover:bg-surface-secondary/45 transition-colors"
              >
                <td className="px-3 py-3 font-semibold text-xs text-foreground whitespace-nowrap tabular-nums">
                  {req.request_number}
                </td>

                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <UserAvatar name={req.user?.full_name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate max-w-28 xl:max-w-36">
                        {req.user?.full_name || 'Anggota'}
                      </p>
                      <p className="text-xs text-muted tabular-nums">
                        {req.user?.member_number || '-'}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center -space-x-2.5 shrink-0">
                      {bookItems.slice(0, 3).map((item, idx) => (
                        <div
                          key={item.id}
                          style={{ zIndex: 10 - idx }}
                          className="relative w-7 h-10 rounded-md overflow-hidden bg-surface-secondary border border-surface shadow-2xs shrink-0"
                        >
                          {item.book?.cover_url ? (
                            <Image
                              src={item.book.cover_url}
                              alt={item.book.title ?? 'Sampul buku'}
                              fill
                              sizes="28px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full text-muted">
                              <BookOpen className="w-3 h-3 opacity-50" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground tabular-nums">
                        {bookItems.length} buku
                      </p>
                      <p className="text-xs text-muted truncate max-w-28 xl:max-w-36">
                        {bookItems[0]?.book?.title || 'Koleksi perpustakaan'}
                        {bookItems.length > 1 ? ` (+${bookItems.length - 1})` : ''}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-3 py-3 whitespace-nowrap">
                  <p className="text-xs font-medium text-foreground tabular-nums">
                    {formatDate(req.requested_at)}
                  </p>
                  <p className="text-xs text-muted tabular-nums">
                    {new Date(req.requested_at).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    WIB
                  </p>
                </td>

                <td className="px-3 py-3 whitespace-nowrap">
                  <RequestDeadlineBadge
                    status={req.status}
                    expiresAt={req.expires_at}
                    pickupDeadline={req.pickup_deadline}
                    requestedAt={req.requested_at}
                  />
                </td>

                <td className="px-3 py-3 whitespace-nowrap">
                  <StatusBadge status={req.status} />
                </td>

                <td className="px-3 py-3 text-right whitespace-nowrap">
                  <Link
                    href={`/admin/requests/${req.id}`}
                    className={`inline-flex items-center justify-center gap-1 min-h-9 px-2.5 text-xs font-semibold rounded-xl transition-colors ${
                      isPending
                        ? 'bg-primary text-white hover:bg-primary-hover shadow-2xs'
                        : 'border border-border bg-surface text-foreground hover:bg-surface-secondary'
                    }`}
                  >
                    <span>{isPending ? 'Verifikasi' : 'Rincian'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </DataTableCard>
  );
}
