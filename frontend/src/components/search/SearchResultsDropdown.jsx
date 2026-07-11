import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Loader2 } from 'lucide-react';
import { classNames } from '../../utils/formatters';

export default function SearchResultsDropdown({
  items,
  isLoading,
  highlightIndex,
  onSelect,
  heading,
  emptyLabel,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="absolute mt-2 w-full glass-card rounded-xl overflow-hidden shadow-xl shadow-navy-200/30 z-40 border border-navy-100"
    >
      <p className="px-4 pt-3 pb-2 text-[11px] font-bold uppercase tracking-wide text-navy-600">
        {heading}
      </p>

      {isLoading ? (
        <div className="flex items-center gap-2 px-4 py-4 text-sm text-navy-600 font-medium">
          <Loader2 className="w-4 h-4 animate-spin" /> Searching…
        </div>
      ) : items.length === 0 ? (
        emptyLabel && <p className="px-4 pb-4 text-sm text-navy-600 font-medium">{emptyLabel}</p>
      ) : (
        <ul className="pb-2 max-h-72 overflow-y-auto">
          {items.map((item, index) => (
            <li key={item.symbol}>
              <button
                onClick={() => onSelect(item)}
                className={classNames(
                  'w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors',
                  index === highlightIndex ? 'bg-brand-50' : 'hover:bg-navy-50'
                )}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-navy-900 truncate">
                    {item.name}
                  </span>
                  <span className="block text-xs text-navy-600 font-medium">
                    {item.exchDisp || 'Equity'}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0 text-xs font-mono font-bold text-brand-700 bg-brand-100 px-2.5 py-1.5 rounded-lg shadow-sm">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {item.symbol}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
