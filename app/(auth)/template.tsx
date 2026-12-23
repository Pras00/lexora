'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface AuthTemplateProps {
  readonly children: ReactNode;
}

export default function AuthTemplate({
  children,
}: Readonly<AuthTemplateProps>) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
