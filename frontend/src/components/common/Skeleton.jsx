import React from 'react';
import { classNames } from '../../utils/formatters';

/**
 * Shimmering placeholder block for content that's still loading. Uses the
 * `shimmer` keyframe already defined in tailwind.config.js.
 */
export default function Skeleton({ className }) {
  return (
    <div
      className={classNames(
        'rounded-lg bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100 bg-[length:200%_100%] animate-shimmer',
        className
      )}
    />
  );
}

export function SkeletonText({ lines = 3, className }) {
  return (
    <div className={classNames('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={classNames('h-3', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  );
}
