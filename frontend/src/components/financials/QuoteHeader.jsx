import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import { SkeletonText } from '../common/Skeleton';
import { formatPrice, formatPercent, formatCompactCurrency, formatCompactNumber } from '../../utils/formatters';

export default function QuoteHeader({ quote, details, isLoading }) {
  if (isLoading || !quote) {
    return (
      <GlassCard>
        <SkeletonText lines={3} />
      </GlassCard>
    );
  }

  const isUp = quote.change >= 0;

  const stats = [
    { label: 'Market Cap', value: formatCompactCurrency(quote.marketCap, quote.currency) },
    { label: 'P/E Ratio', value: quote.peRatio ? quote.peRatio.toFixed(1) : '—' },
    { label: 'EPS', value: quote.eps ? formatPrice(quote.eps, quote.currency) : '—' },
    { label: '52W High', value: formatPrice(quote.fiftyTwoWeekHigh, quote.currency) },
    { label: '52W Low', value: formatPrice(quote.fiftyTwoWeekLow, quote.currency) },
    { label: 'Volume', value: formatCompactNumber(quote.volume) },
  ];

  return (
    <GlassCard className="relative overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-brand-700 bg-brand-100 w-fit px-3 py-1.5 rounded-lg mb-3 tracking-wide">
            {quote.symbol} · {quote.exchange}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight">
            {quote.companyName}
          </h1>
          {details?.sector && (
            <p className="text-sm text-navy-600 mt-2 font-semibold">
              {details.sector} · {details.industry}
            </p>
          )}
        </div>

        <div className="text-right">
          <p className="font-display text-4xl sm:text-5xl font-bold text-navy-900 tabular-nums">
            {formatPrice(quote.price, quote.currency)}
          </p>
          <p
            className={`flex items-center justify-end gap-1 text-sm font-bold mt-2 ${
              isUp ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {isUp ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
            {formatPrice(Math.abs(quote.change), quote.currency)} (
            {formatPercent(quote.changePercent, { isFraction: false, signed: false })})
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-8 pt-8 border-t border-navy-100">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="text-[11px] uppercase tracking-wide text-navy-600 font-bold">
              {stat.label}
            </p>
            <p className="text-sm font-bold text-navy-900 mt-1 tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
