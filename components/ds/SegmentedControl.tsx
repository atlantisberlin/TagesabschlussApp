import { cn } from '@/lib/cn';

export interface SegOption {
  value: string;
  label: string;
  /** Status dot next to the label — 'neutral' = ausgeglichen, 'accent-2' = Differenz. Omit for no dot. */
  dot?: 'neutral' | 'accent-2';
}

export function SegmentedControl({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: SegOption[];
}) {
  return (
    <div className="inline-flex border border-divider overflow-hidden">
      {options.map((opt, i) => (
        <label
          key={opt.value}
          className={cn(
            'relative inline-flex items-center gap-[8px] px-[12px] py-[7px] text-[13px] cursor-pointer',
            'has-[:checked]:bg-accent has-[:checked]:text-bg',
            'has-[:not(:checked)]:hover:bg-[color-mix(in_srgb,var(--color-text)_7%,transparent)]',
            'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:-outline-offset-2',
            i > 0 && 'border-l border-divider'
          )}
        >
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            className="sr-only"
          />
          {opt.label}
          {opt.dot && (
            <i
              className={cn(
                'inline-block w-[6px] h-[6px] rounded-full',
                opt.dot === 'neutral' ? 'bg-neutral-400' : 'bg-accent-2-600'
              )}
            />
          )}
        </label>
      ))}
    </div>
  );
}
