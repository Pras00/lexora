'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LexoraLogo } from '@/components/shared/LexoraLogo';
import type { NavGroup, NavItem } from '@/lib/navigation';

interface MobileNavProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly navigation: readonly NavItem[];
  readonly groups?: readonly NavGroup[];
  readonly isAdmin?: boolean;
}

export function MobileNav({
  isOpen,
  onClose,
  navigation,
  groups,
  isAdmin,
}: Readonly<MobileNavProps>) {
  const pathname = usePathname();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          {/* Drawer slide-in */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-y-0 left-0 w-72 bg-surface border-r border-border shadow-xl flex flex-col z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between h-16 px-6 border-b border-border">
              <Link
                href="/"
                onClick={onClose}
                title="Kembali ke Beranda"
                className="flex items-center hover:opacity-85 transition-opacity group cursor-pointer"
              >
                <LexoraLogo size="sm" badge={isAdmin ? 'Admin' : undefined} />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-muted hover:text-foreground hover:bg-surface-secondary transition-colors cursor-pointer"
                aria-label="Tutup menu navigasi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nav items */}
            <nav aria-label="Navigasi mobile" className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
              {(groups && groups.length > 0 ? groups : [{ label: '', items: navigation }]).map((group) => (
                <div key={group.label || 'default'} className="space-y-1">
                  {group.label && (
                    <p className="px-3 text-xs font-semibold text-muted uppercase tracking-wider">
                      {group.label}
                    </p>
                  )}
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive =
                        item.href === '/dashboard' || item.href === '/admin/dashboard'
                          ? pathname === item.href
                          : pathname.startsWith(item.href);

                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={onClose}
                          className={cn(
                            'flex items-center gap-3 px-3.5 min-h-11 text-sm font-medium rounded-xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                            isActive
                              ? 'bg-accent-subtle text-primary dark:text-accent font-semibold'
                              : 'text-muted hover:text-foreground hover:bg-surface-secondary'
                          )}
                        >
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
