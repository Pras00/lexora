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
  const isMember = user?.profile?.role === 'member';

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-4 sm:px-6 bg-surface/85 backdrop-blur-md border-b border-border transition-colors">
      <div className="flex items-center gap-2 min-w-0">
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="lg:hidden h-11 w-11 -ml-2 inline-flex items-center justify-center rounded-xl text-foreground hover:text-primary hover:bg-surface-secondary/70 transition-colors cursor-pointer shrink-0"
            aria-label="Buka menu navigasi"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        {title && (
          <p className="text-sm font-semibold text-foreground truncate">
            {title}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isMember && <CartButton />}
        <ThemeToggle className="w-11 h-11 lg:w-9 lg:h-9" />
        <div className="w-px h-5 bg-border mx-0.5" aria-hidden="true" />
        {user && <UserMenu user={user} />}
      </div>
    </header>
  );
}
