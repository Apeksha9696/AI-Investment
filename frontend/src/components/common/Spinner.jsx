import React from 'react';

/**
 * A dual-ring spinner styled to match the investment platform's brand palette — used
 * instead of a generic browser spinner so loading states still feel professional
 * and on-brand.
 */
export default function Spinner({ size = 20, label }) {
  return (
    <div className="inline-flex items-center gap-3" role="status">
      <span
        className="inline-block rounded-full border-2 border-navy-200 border-t-brand-600 animate-spin"
        style={{ width: size, height: size }}
      />
      {label && <span className="text-sm text-navy-700 font-medium">{label}</span>}
      <span className="sr-only">Loading</span>
    </div>
  );
}
