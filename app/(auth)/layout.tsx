import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { AuthShell } from '@/components/auth/AuthShell';

interface AuthLayoutProps {
  readonly children: ReactNode;
}

export default function AuthLayout({ children }: Readonly<AuthLayoutProps>) {
  return (
    <MotionConfig reducedMotion="user">
      <AuthShell>{children}</AuthShell>
    </MotionConfig>
  );
}
