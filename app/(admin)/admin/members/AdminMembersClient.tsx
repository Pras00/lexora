'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SearchInput } from '@/components/shared/SearchInput';
import { FilterTabs } from '@/components/shared/FilterTabs';
import { Pagination } from '@/components/shared/Pagination';
import { DataTableCard, DataTableHeader } from '@/components/shared/DataTable';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { EmptyState } from '@/components/shared/EmptyState';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatDate } from '@/lib/utils';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import type { Profile } from '@/types';
import { updateMemberStatus } from '@/app/actions/members';

export type AdminMemberRow = Profile & { readonly email?: string | null };

interface AdminMembersClientProps {
  readonly initialMembers: AdminMemberRow[];
}

type TargetStatus = 'active' | 'suspended' | 'blocked';
type StatusFilter = 'all' | TargetStatus;

const STATUS_ACTION_COPY: Record<
  TargetStatus,
  { title: string; confirmLabel: string; verb: string; destructive: boolean }
> = {
  active: {
    title: 'Aktifkan Kembali Anggota',
    confirmLabel: 'Ya, Aktifkan',
    verb: 'mengaktifkan kembali akun',
    destructive: false,
  },
  suspended: {
    title: `Tangguhkan Anggota (${CIRCULATION_RULES.SUSPENSION_DAYS} Hari)`,
    confirmLabel: `Ya, Suspend ${CIRCULATION_RULES.SUSPENSION_DAYS} Hari`,
    verb: `menangguhkan selama ${CIRCULATION_RULES.SUSPENSION_DAYS} hari akun`,
    destructive: true,
  },
  blocked: {
    title: 'Blokir Akun Anggota',
    confirmLabel: 'Ya, Blokir Akun',
    verb: 'memblokir akses akun',
    destructive: true,
  },
};

export function AdminMembersClient({
  initialMembers,
}: Readonly<AdminMembersClientProps>) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pendingAction, setPendingAction] = useState<{
    member: AdminMemberRow;
    nextStatus: TargetStatus;
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const tabOptions = useMemo(
    () => [
      { value: 'all' as const, label: 'Semua', count: initialMembers.length },
      {
        value: 'active' as const,
        label: 'Aktif',
        count: initialMembers.filter((m) => m.status === 'active').length,
      },
      {
        value: 'suspended' as const,
        label: 'Ditangguhkan',
        count: initialMembers.filter((m) => m.status === 'suspended').length,
      },
      {
        value: 'blocked' as const,
        label: 'Diblokir',
        count: initialMembers.filter((m) => m.status === 'blocked').length,
      },
    ],
    [initialMembers]
  );

  const filteredMembers = useMemo(() => {
    const q = search.toLowerCase().trim();
    return initialMembers.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.member_number.toLowerCase().includes(q) ||
        Boolean(m.email?.toLowerCase().includes(q)) ||
        Boolean(m.phone?.toLowerCase().includes(q))
      );
    });
  }, [initialMembers, search, statusFilter]);

  const totalPages = Math.ceil(filteredMembers.length / pageSize) || 1;
  const activePage = Math.min(currentPage, totalPages);
  const paginatedMembers = useMemo(() => {
    const start = (activePage - 1) * pageSize;
    return filteredMembers.slice(start, start + pageSize);
  }, [filteredMembers, activePage, pageSize]);

  const handleConfirmStatusChange = async () => {
    if (!pendingAction) return;
    setIsUpdating(true);
    setFeedback(null);

    try {
      const res = await updateMemberStatus(
        pendingAction.member.id,
        pendingAction.nextStatus
      );
      if (!res.success) {
        setFeedback({
          type: 'error',
          text: res.error || 'Gagal memperbarui status anggota.',
        });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Status akun ${pendingAction.member.full_name} berhasil diperbarui.`,
      });
      setPendingAction(null);
      router.refresh();
    } catch {
      setFeedback({
        type: 'error',
        text: 'Gagal memperbarui status anggota.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const dialogCopy = pendingAction
    ? STATUS_ACTION_COPY[pendingAction.nextStatus]
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Anggota"
        description="Pantau data kontak, masa penangguhan, dan kepatuhan peminjaman seluruh anggota."
      />

      {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <FilterTabs
          options={tabOptions}
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setCurrentPage(1);
          }}
        />
        <div className="w-full lg:w-72 shrink-0">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Cari nama, email, atau nomor..."
          />
        </div>
      </div>

      {filteredMembers.length > 0 ? (
        <DataTableCard
          footer={
            <Pagination
              currentPage={activePage}
              totalPages={totalPages}
              totalItems={filteredMembers.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          }
        >
          <table className="w-full text-sm">
            <DataTableHeader>
              <tr>
                <th className="px-5 py-3 text-left">Anggota</th>
                <th className="px-5 py-3 text-left">Kontak</th>
                <th className="px-5 py-3 text-left whitespace-nowrap">Bergabung</th>
                <th className="px-5 py-3 text-right whitespace-nowrap">No-Show</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Ubah Status</th>
              </tr>
            </DataTableHeader>
            <tbody className="divide-y divide-border/70 text-foreground">
              {paginatedMembers.map((m) => (
                <tr
                  key={m.id}
                  className="hover:bg-surface-secondary/45 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={m.full_name} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate max-w-44">
                          {m.full_name}
                        </p>
                        <p className="text-xs text-muted tabular-nums">
                          {m.member_number}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <p className="text-foreground truncate max-w-48">
                      {m.email || '-'}
                    </p>
                    <p className="text-muted tabular-nums">
                      {m.phone || 'Tanpa telepon'}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-muted whitespace-nowrap tabular-nums">
                    {formatDate(m.created_at)}
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs font-medium tabular-nums whitespace-nowrap">
                    <span
                      className={
                        m.no_show_count >=
                        CIRCULATION_RULES.MAX_NO_SHOW_BEFORE_SUSPEND
                          ? 'text-rose-700 dark:text-rose-300 font-semibold'
                          : 'text-foreground'
                      }
                    >
                      {m.no_show_count} / {CIRCULATION_RULES.MAX_NO_SHOW_BEFORE_SUSPEND}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="space-y-1">
                      <StatusBadge status={m.status} />
                      {m.status === 'suspended' && m.suspended_until && (
                        <p className="text-[11px] text-amber-700 dark:text-amber-300 tabular-nums">
                          s.d. {formatDate(m.suspended_until)}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    {m.role === 'admin' ? (
                      <span className="text-xs text-muted font-medium">
                        Akun Pustakawan
                      </span>
                    ) : (
                      <div className="flex items-center justify-end gap-1.5">
                        {m.status !== 'active' && (
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                member: m,
                                nextStatus: 'active',
                              })
                            }
                            className="min-h-9 px-3 text-xs rounded-xl border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 font-semibold cursor-pointer"
                          >
                            Aktifkan
                          </button>
                        )}
                        {m.status === 'active' && (
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                member: m,
                                nextStatus: 'suspended',
                              })
                            }
                            className="min-h-9 px-3 text-xs rounded-xl border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 font-semibold cursor-pointer"
                          >
                            Suspend {CIRCULATION_RULES.SUSPENSION_DAYS} Hari
                          </button>
                        )}
                        {m.status !== 'blocked' && (
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                member: m,
                                nextStatus: 'blocked',
                              })
                            }
                            className="min-h-9 px-3 text-xs rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold cursor-pointer"
                          >
                            Blokir
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataTableCard>
      ) : (
        <EmptyState
          icon={Users}
          title="Tidak ada anggota ditemukan"
          description="Data anggota tidak ditemukan untuk kriteria pencarian ini."
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingAction && dialogCopy)}
        title={dialogCopy?.title || 'Ubah Status Anggota'}
        message={
          pendingAction && dialogCopy
            ? `Apakah Anda yakin ingin ${dialogCopy.verb} "${pendingAction.member.full_name}" (${pendingAction.member.member_number})?`
            : ''
        }
        confirmText={dialogCopy?.confirmLabel || 'Konfirmasi'}
        cancelText="Batal"
        isDestructive={dialogCopy?.destructive}
        isLoading={isUpdating}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
