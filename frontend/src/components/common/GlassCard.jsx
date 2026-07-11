import React from 'react';
import { classNames } from '../../utils/formatters';

/**
 * The base glassmorphic surface used throughout the terminal. Wraps the
 * `.glass-card` primitive defined in index.css so every panel in the app
 * shares identical blur/border/shadow treatment.
 */
export default function GlassCard({
  as: Component = 'div',
  hover = false,
  padding = 'p-6',
  className,
  children,
  ...rest
}) {
  return (
    <Component
      className={classNames(
        'glass-card rounded-2xl',
        hover && 'glass-card-hover',
        padding,
        className
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
