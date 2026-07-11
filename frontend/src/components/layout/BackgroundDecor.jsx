import React from 'react';

/**
 * Fixed, non-interactive ambient backdrop: the dot-grid texture plus two
 * slow-drifting glow orbs. Isolated from PageShell so it never competes
 * with foreground content in the DOM stacking order, and so any single
 * page can opt out of it if needed.
 */
export default function BackgroundDecor() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0 lab-dot-bg" />
      <div className="absolute -top-24 -left-24 w-[32rem] h-[32rem] rounded-full glow-orb-blue animate-float-slow" />
      <div className="absolute top-1/3 -right-32 w-[28rem] h-[28rem] rounded-full glow-orb-gold animate-float-medium" />
      <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-white to-transparent" />
    </div>
  );
}
