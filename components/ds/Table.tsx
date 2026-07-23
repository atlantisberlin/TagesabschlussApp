import { cn } from '@/lib/cn';

export function Table({ className, children, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table className={cn('w-full border-collapse text-[14px]', className)} {...props}>
      {children}
    </table>
  );
}

export function Th({ className, children, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        'text-left text-[11px] uppercase tracking-[0.08em] text-neutral-600 p-[var(--space-2)] border-b border-divider',
        className
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function Td({ className, children, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn('p-[var(--space-2)] border-b border-[color-mix(in_srgb,var(--color-text)_8%,transparent)]', className)}
      {...props}
    >
      {children}
    </td>
  );
}
