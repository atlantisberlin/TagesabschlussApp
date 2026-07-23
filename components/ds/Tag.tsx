import { cn } from '@/lib/cn';

type Variant = 'accent' | 'accent-2' | 'neutral' | 'outline';

const variantClasses: Record<Variant, string> = {
  accent: 'bg-accent-100 text-accent-800',
  'accent-2': 'bg-accent-2-100 text-accent-2-800',
  neutral: 'bg-neutral-100 text-neutral-800',
  outline: 'border border-accent text-accent',
};

export function Tag({ variant = 'neutral', className, children }: { variant?: Variant; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex items-center text-[11px] tracking-[0.02em] px-[10px] py-[3px]', variantClasses[variant], className)}>
      {children}
    </span>
  );
}
