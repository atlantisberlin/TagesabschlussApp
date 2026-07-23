import { cn } from '@/lib/cn';
import { Blueprint } from './Blueprint';

interface CardProps {
  className?: string;
  children: React.ReactNode;
  /** Every card in this app wears the blueprint frame (transparent + hairline + corner marks); only opt out for special cases. */
  blueprint?: boolean;
}

export function Card({ className, children, blueprint = true }: CardProps) {
  const inner = <div className={cn('flex flex-col gap-[var(--space-2)] p-[var(--space-3)]', className)}>{children}</div>;
  return blueprint ? <Blueprint>{inner}</Blueprint> : <div className={cn('border border-divider', className)}>{inner}</div>;
}

export function CardKicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('font-heading text-[10px] uppercase tracking-[0.1em] text-accent', className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('font-heading font-semibold text-[17px]', className)}>{children}</div>;
}

export function CardBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex-1 text-[13px] opacity-80', className)}>{children}</div>;
}

export function CardMeta({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex items-center gap-[6px] text-[11px] text-neutral-600', className)}>{children}</div>;
}
