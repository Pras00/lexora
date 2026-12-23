'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Users } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SearchInput } from '@/components/shared/SearchInput';
import { EmptyState } from '@/components/shared/EmptyState';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatDate } from '@/lib/utils';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import type { Profile } from '@/types';
import { updateMemberStatus } from '@/app/actions/members';

interface AdminMembersClientProps {
  readonly initialMembers: Profile[];
}

type TargetStatus = 'active' | 'suspended' | 'blocked';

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
    title: 'Tangguhkan Anggota (7 Hari)',
    confirmLabel: 'Ya, Suspend 7 Hari',
    verb: 'menangguhkan selama 7 hari akun',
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
  const [statusFilter, setStatusFilter] = useState('all');
  const [pendingAction, setPendingAction] = useState<{
    member: Profile;
    nextStatus: TargetStatus;
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filteredMembers = useMemo(() => {
    return initialMembers.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          m.full_name.toLowerCase().includes(q) ||
          m.member_number.toLowerCase().includes(q) ||
          Boolean(m.phone?.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [initialMembers, search, statusFilter]);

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
        title="Daftar Anggota Perpustakaan"
        description="Pantau status keaktifan kartu anggota dan riwayat kepatuhan sirkulasi."
      />

      {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-surface">
        <div className="w-full sm:w-80">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, no. anggota (LX-XXXX)..."
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label htmlFor="member-status-filter" className="sr-only">
            Filter status anggota
          </label>
          <select
            id="member-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto h-11 px-3 text-base sm:text-xs font-medium rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="suspended">Ditangguhkan (Suspended)</option>
            <option value="blocked">Diblokir</option>
          </select>
        </div>
      </div>

      {filteredMembers.length > 0 ? (
        <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-secondary/70 border-b border-border text-muted uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Nama & No. Anggota</th>
                  <th className="px-5 py-3.5">Telepon</th>
                  <th className="px-5 py-3.5">Tanggal Bergabung</th>
                  <th className="px-5 py-3.5">No-Show</th>
                  <th className="px-5 py-3.5">Status Akun</th>
                  <th className="px-5 py-3.5 text-right">Ubah Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-foreground">
                {filteredMembers.map((m) => (
                  <tr
                    key={m.id}
                    className="hover:bg-surface-secondary/40 transition-colors"
                  >
                    <td className="px-5 py-4 font-semibold">
                      <div className="text-sm">{m.full_name}</div>
                      <div className="lib-index-label text-xs text-primary">
                        {m.member_number}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted">{m.phone || '-'}</td>
                    <td className="px-5 py-4 text-muted">
                      {formatDate(m.created_at)}
                    </td>
                    <td className="px-5 py-4 font-medium tabular-nums">
                      <span
                        className={
                          m.no_show_count >=
                          CIRCULATION_RULES.MAX_NO_SHOW_BEFORE_SUSPEND
                            ? 'text-rose-600 dark:text-rose-400 font-bold'
                            : ''
                        }
                      >
                        {m.no_show_count} /{' '}
                        {CIRCULATION_RULES.MAX_NO_SHOW_BEFORE_SUSPEND}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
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
                              className="px-2.5 py-1.5 text-xs rounded-lg border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 font-medium cursor-pointer"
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
                              className="px-2.5 py-1.5 text-xs rounded-lg border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 font-medium cursor-pointer"
                            >
                              Suspend 7 Hari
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
                              className="px-2.5 py-1.5 text-xs rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium cursor-pointer"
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
          </div>
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="Tidak Ada Anggota"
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
