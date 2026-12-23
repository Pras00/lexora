'use client';

import { Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';
import { CartButton } from './CartButton';
import type { Profile } from '@/types';

interface TopBarProps {
  readonly onToggleMobileSidebar?: () => void;
  readonly user?: {
    email?: string;
    profile?: Profile | null;
  };
  readonly title?: string;
}

export function TopBar({
  onToggleMobileSidebar,
  user,
  title,
}: Readonly<TopBarProps>) {
  const isMember = user?.profile?.role !== 'admin';

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-5 md:px-6 bg-surface/80 backdrop-blur-md border-b border-border transition-colors">
      <div className="flex items-center gap-3">
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="md:hidden h-11 w-11 -ml-2 inline-flex items-center justify-center rounded-xl text-foreground hover:text-primary transition-colors cursor-pointer"
            aria-label="Buka menu navigasi"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        {title && (
          <p className="text-sm font-semibold text-foreground truncate">
            {title}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isMember && <CartButton />}
        <ThemeToggle className="w-11 h-11 md:w-9 md:h-9" />
        <div className="w-px h-5 bg-border mx-0.5" />
        {user && <UserMenu user={user} />}
      </div>
    </header>
  );
}
