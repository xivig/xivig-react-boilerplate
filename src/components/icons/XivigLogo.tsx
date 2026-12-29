import xivigLogo from '@/assets/xivig-logo.png';
import { cn } from '@/utils/cn';

interface XivigLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-5 w-5',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
} as const;

export function XivigLogo({ size = 'md', className }: XivigLogoProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-sm ring-1 ring-slate-200/60 dark:ring-white/15',
        SIZE_CLASSES[size],
        className
      )}
    >
      <img
        src={xivigLogo}
        alt="XIVIG logo"
        className="h-full w-full object-contain"
        decoding="async"
      />
    </span>
  );
}
