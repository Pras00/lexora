'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Settings, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';
import { UserAvatar } from '@/components/shared/UserAvatar';
import type { Profile } from '@/types';

interface UserMenuProps {
  readonly user: {
    id?: string;
    email?: string;
    user_metadata?: {
      full_name?: string;
      role?: string;
    };
    profile?: Profile | null;
  };
}

export function UserMenu({ user }: Readonly<UserMenuProps>) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const fullName =
    user.profile?.full_name ||
    user.user_metadata?.full_name ||
    user.email?.split('@')[0] ||
    'Anggota';
  const email = user.email || '';
  const role = user.profile?.role || user.user_metadata?.role || 'member';

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Abaikan jika fetch logout gagal
    }

    // Bersihkan keranjang agar tidak tertinggal pada perangkat bersama
    useCartStore.getState().clearCart();
    setIsOpen(false);
    router.push('/');
    router.refresh();
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 p-1 rounded-xl hover:bg-surface-secondary transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Buka menu profil"
      >
        <UserAvatar name={fullName} size="md" className="border border-primary/15" />
        <span className="hidden sm:block text-xs font-semibold text-foreground max-w-44 truncate pr-1">
          {fullName}
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-64 rounded-2xl border border-border bg-surface shadow-lg py-2 z-50 text-sm"
          >
            <div className="px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-foreground truncate">{fullName}</p>
                {role === 'admin' && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-primary/10 text-primary">
                    <ShieldCheck className="w-3 h-3 mr-0.5" aria-hidden="true" />
                    Admin
                  </span>
                )}
              </div>
              {email && (
                <p className="text-xs text-muted truncate mt-0.5">{email}</p>
              )}
            </div>

            <div className="py-1">
              <Link
                href={role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-foreground hover:bg-surface-secondary transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-primary" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>

              <Link
                href={role === 'admin' ? '/admin/profile' : '/profile'}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-foreground hover:bg-surface-secondary transition-colors"
              >
                <Settings className="w-4 h-4 text-muted" aria-hidden="true" />
                <span>Pengaturan Akun</span>
              </Link>
            </div>

            <div className="pt-1 border-t border-border">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-left font-medium cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
