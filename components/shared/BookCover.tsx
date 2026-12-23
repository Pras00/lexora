'use client';

import { useState } from 'react';
import Image from 'next/image';
import { BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isSafeCoverUrl } from '@/lib/validations/book.schema';

interface BookCoverProps {
  readonly src: string | null | undefined;
  readonly alt: string;
  readonly sizes: string;
  readonly className?: string;
  readonly imageClassName?: string;
  readonly iconClassName?: string;
  readonly priority?: boolean;
}

export function BookCover({
  src,
  alt,
  sizes,
  className,
  imageClassName,
  iconClassName = 'w-8 h-8',
  priority = false,
}: Readonly<BookCoverProps>) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmed = src?.trim() ?? '';
  const canRender =
    trimmed.length > 0 && isSafeCoverUrl(trimmed) && failedSrc !== trimmed;

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-surface-secondary flex items-center justify-center',
        className
      )}
    >
      {canRender ? (
        <Image
          src={trimmed}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn('object-cover object-center', imageClassName)}
          onError={() => setFailedSrc(trimmed)}
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full text-muted/60">
          <BookOpen className={iconClassName} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
