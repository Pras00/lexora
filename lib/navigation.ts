import type { ComponentType } from 'react';
import {
  AlertCircle,
  ArrowRightLeft,
  BarChart3,
  BookOpen,
  BookmarkCheck,
  CircleAlert,
  ClipboardList,
  History,
  Inbox,
  LayoutDashboard,
  Tags,
  User,
  Users,
} from 'lucide-react';

export interface NavItem {
  readonly name: string;
  readonly href: string;
  readonly icon: ComponentType<{ className?: string }>;
}

export interface NavGroup {
  readonly label: string;
  readonly items: readonly NavItem[];
}

export const USER_NAVIGATION: readonly NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Katalog Buku', href: '/catalog', icon: BookOpen },
  { name: 'Pengajuan Saya', href: '/requests', icon: ClipboardList },
  { name: 'Buku Dipinjam', href: '/loans', icon: BookmarkCheck },
  { name: 'Riwayat Selesai', href: '/history', icon: History },
  { name: 'Daftar Denda', href: '/fines', icon: AlertCircle },
  { name: 'Profil Saya', href: '/profile', icon: User },
];

export const ADMIN_NAV_GROUPS: readonly NavGroup[] = [
  {
    label: 'Ringkasan',
    items: [
      { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Layanan Loket Sirkulasi',
    items: [
      { name: 'Pengajuan', href: '/admin/requests', icon: Inbox },
      { name: 'Peminjaman', href: '/admin/loans', icon: ArrowRightLeft },
      { name: 'Denda & Sanksi', href: '/admin/fines', icon: CircleAlert },
    ],
  },
  {
    label: 'Inventori & Anggota',
    items: [
      { name: 'Katalog Buku', href: '/admin/books', icon: BookOpen },
      { name: 'Kategori', href: '/admin/categories', icon: Tags },
      { name: 'Anggota', href: '/admin/members', icon: Users },
      { name: 'Laporan', href: '/admin/reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Akun',
    items: [
      { name: 'Profil Pustakawan', href: '/admin/profile', icon: User },
    ],
  },
];

export const ADMIN_NAVIGATION: readonly NavItem[] = ADMIN_NAV_GROUPS.flatMap(
  (group) => [...group.items]
);
