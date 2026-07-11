import React from 'react';
import { Loader2 } from 'lucide-react';
import { classNames } from '../../utils/formatters';

const VARIANTS = {
  primary: 'lab-btn-primary',
  secondary: 'lab-btn-secondary',
  ghost: 'px-4 py-2 text-navy-700 hover:text-brand-700 hover:bg-brand-50 rounded-xl transition-colors duration-200 font-bold',
};

export default function Button({
  variant = 'primary',
  isLoading = false,
  icon: Icon,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={classNames(
        VARIANTS[variant],
        'inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        className
      )}
      {...rest}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="w-4 h-4" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
