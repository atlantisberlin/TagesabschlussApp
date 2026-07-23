import { cn } from '@/lib/cn';
import { CornerMarks } from './Blueprint';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: boolean;
  block?: boolean;
}

const base =
  'relative inline-flex items-center justify-center gap-[6px] font-heading font-semibold text-[14px] border disabled:opacity-45 disabled:cursor-not-allowed transition-colors';

const variantClasses: Record<Variant, string> = {
  primary: 'bg-accent text-bg border-accent hover:bg-accent-600 active:bg-accent-700',
  secondary:
    'bg-transparent border-divider hover:bg-[color-mix(in_srgb,var(--color-text)_7%,transparent)] active:bg-[color-mix(in_srgb,var(--color-text)_14%,transparent)]',
  ghost:
    'bg-transparent border-transparent text-accent px-[var(--space-1)] hover:bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] active:bg-[color-mix(in_srgb,var(--color-accent)_18%,transparent)]',
};

/** The primary button is the one solid/filled object in this wireframe system — it still wears the corner marks. */
export function Button({ variant = 'secondary', icon = false, block = false, className, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        base,
        variantClasses[variant],
        icon ? 'w-9 h-9 p-0' : 'py-[var(--space-2)] px-[calc(var(--space-3)*1.2)]',
        block && 'w-full mt-[var(--space-2)]',
        className
      )}
      {...props}
    >
      {variant === 'primary' && <CornerMarks />}
      {children}
    </button>
  );
}
