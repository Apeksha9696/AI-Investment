import React from 'react';
import { classNames } from '../../utils/formatters';

/**
 * Reusable "nothing here yet / something went wrong" panel. Treats
 * emptiness as an invitation to act rather than a dead end — always
 * pairs the explanation with a next step where one makes sense.
 */
export default function EmptyState({ icon: Icon, title, description, action, tone = 'slate', className }) {
  const iconTone = tone === 'rose' ? 'text-rose-500 bg-rose-100' : 'text-navy-500 bg-navy-100';
  return (
    <div className={classNames('flex flex-col items-center text-center py-12 px-6', className)}>
      {Icon && (
        <div className={classNames('w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-sm', iconTone)}>
          <Icon className="w-7 h-7" aria-hidden="true" />
        </div>
      )}
      <h3 className="font-display text-xl font-bold text-navy-900">{title}</h3>
      {description && <p className="mt-2 text-sm text-navy-700 max-w-sm font-medium">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
