import { cn } from '@/lib/cn';

export function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('flex flex-col', className)}>
      <label className="text-[12px] text-[color-mix(in_srgb,var(--color-text)_70%,transparent)] mb-[5px]">{label}</label>
      {children}
    </div>
  );
}

export const inputClasses =
  'w-full min-h-9 px-[10px] py-[6px] text-[14px] bg-surface border border-divider hover:border-[color-mix(in_srgb,var(--color-text)_45%,transparent)] focus-visible:border-accent tabular-nums';

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputClasses, props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(inputClasses, props.className)} />;
}
