import { cn } from '@/lib/cn';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  width?: number;
  children: React.ReactNode;
}

/**
 * Note: the source styles.css's blueprint override literally reads
 * ".card, .dialog { background: transparent; ... }" alongside the base rule giving .dialog a
 * solid surface fill + shadow-lg ("a modal at the top elevation"). A fully transparent modal
 * panel over its own backdrop doesn't read as elevated (no surface for the shadow to sit on),
 * and the "no fill" rule is scoped to cards/figures in the written guidance — so this keeps the
 * solid surface fill for the dialog specifically, treating the transparency override as meant
 * for cards only. Revisit if a dialog screenshot from the design turns up contradicting this.
 */
export function Dialog({ open, onClose, width = 440, children }: DialogProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 grid place-items-center p-[var(--space-4)] bg-[color-mix(in_srgb,var(--color-neutral-900)_50%,transparent)] z-50"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex flex-col gap-[var(--space-3)] p-[var(--space-4)] bg-surface border border-divider shadow-lg w-full"
        style={{ maxWidth: width }}
      >
        {children}
      </div>
    </div>
  );
}

export function DialogTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('font-heading font-semibold text-[20px]', className)}>{children}</div>;
}

export function DialogBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('text-[14px] opacity-85 flex flex-col gap-[var(--space-2)]', className)}>{children}</div>;
}

export function DialogActions({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex justify-end gap-[var(--space-2)] mt-[var(--space-2)]', className)}>{children}</div>;
}
