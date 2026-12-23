'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

interface AuthTabSwitcherProps {
  readonly activeTab: 'login' | 'register';
}

const TABS = [
  { id: 'login', label: 'Masuk', href: '/login' },
  { id: 'register', label: 'Daftar', href: '/register' },
] as const;

export function AuthTabSwitcher({ activeTab }: Readonly<AuthTabSwitcherProps>) {
  return (
    <nav
      aria-label="Pilih mode akses akun"
      className="auth-tab-track grid grid-cols-2 p-1 rounded-xl mb-5 lg:mb-4"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={`relative min-h-11 lg:min-h-9 rounded-lg text-sm font-semibold flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt dark:focus-visible:ring-indigo-400 ${
              isActive
                ? 'text-lib-ink dark:text-white'
                : 'auth-muted hover:text-lib-ink dark:hover:text-white'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="auth-mode-pill"
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 34,
                }}
                className="auth-tab-pill absolute inset-0 rounded-lg"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
