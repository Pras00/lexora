import { cn } from '@/lib/utils';

interface UserAvatarProps {
  readonly name?: string | null;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
  sm: 'w-8 h-8 text-xs rounded-lg',
  md: 'w-9 h-9 text-sm rounded-xl',
  lg: 'w-12 h-12 text-base rounded-2xl',
};

function getInitials(name?: string | null): string {
  const cleaned = (name ?? '').trim();
  if (!cleaned) return 'U';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserAvatar({
  name,
  size = 'sm',
  className,
}: Readonly<UserAvatarProps>) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex items-center justify-center shrink-0 font-semibold bg-accent-subtle text-primary dark:text-accent select-none',
        SIZE_CLASSES[size],
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
