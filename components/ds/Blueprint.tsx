import { cn } from '@/lib/cn';

/** The four "+" registration marks alone — use inside an element that already has `relative` + its own border. */
export function CornerMarks() {
  return (
    <>
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
    </>
  );
}

/**
 * Wraps a child in the "blueprint" wireframe frame: hairline border + four "+" registration
 * marks at the corners (see .corner rules in app/globals.css). Every card, figure and the
 * primary button in this design system wears this frame — never drop the corner marks.
 */
export function Blueprint({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('relative border border-divider', className)}>
      <CornerMarks />
      {children}
    </div>
  );
}
