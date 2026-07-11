import React from 'react';
import { classNames } from '../../utils/formatters';

// Tone -> Tailwind class map. Explicit (not dynamically constructed) so
// Tailwind's content scanner can see every class name and won't purge it.
const TONE_CLASSES = {
  brand: 'bg-brand-100 text-brand-700 border-brand-300 font-bold',
  emerald: 'bg-emerald-100 text-emerald-700 border-emerald-300 font-bold',
  rose: 'bg-rose-100 text-rose-700 border-rose-300 font-bold',
  amber: 'bg-amber-100 text-amber-700 border-amber-300 font-bold',
  slate: 'bg-navy-100 text-navy-700 border-navy-300 font-bold',
};

export default function Badge({ tone = 'slate', className, children }) {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border shadow-sm',
        TONE_CLASSES[tone] || TONE_CLASSES.slate,
        className
      )}
    >
      {children}
    </span>
  );
}
