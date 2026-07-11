import React from 'react';
import GlassCard from '../common/GlassCard';
import { SkeletonText } from '../common/Skeleton';
import { formatPercent, formatCompactCurrency } from '../../utils/formatters';

export default function KeyStatsGrid({ details, isLoading }) {
  if (isLoading || !details) {
    return (
      <GlassCard>
        <SkeletonText lines={4} />
      </GlassCard>
    );
  }

  const groups = [
    {
      title: 'Profitability',
      items: [
        { label: 'Profit Margin', value: formatPercent(details.profitMargin) },
        { label: 'Operating Margin', value: formatPercent(details.operatingMargin) },
        { label: 'Return on Equity', value: formatPercent(details.returnOnEquity) },
        { label: 'Return on Assets', value: formatPercent(details.returnOnAssets) },
      ],
    },
    {
      title: 'Growth & Risk',
      items: [
        { label: 'Revenue Growth', value: formatPercent(details.revenueGrowth) },
        { label: 'Beta', value: details.beta != null ? details.beta.toFixed(2) : '—' },
        { label: 'Debt / Equity', value: details.debtToEquity != null ? `${details.debtToEquity.toFixed(1)}%` : '—' },
      ],
    },
    {
      title: 'Balance Sheet',
      items: [
        { label: 'Total Cash', value: formatCompactCurrency(details.totalCash) },
        { label: 'Total Debt', value: formatCompactCurrency(details.totalDebt) },
        { label: 'Free Cash Flow', value: formatCompactCurrency(details.freeCashflow) },
      ],
    },
  ];

  return (
    <GlassCard>
      <h2 className="font-display font-bold text-navy-900 mb-6 text-lg">Key Statistics</h2>
      <div className="grid sm:grid-cols-3 gap-6">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="text-[11px] uppercase tracking-wide text-navy-600 font-bold mb-3">
              {group.title}
            </p>
            <dl className="space-y-2.5">
              {group.items.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3">
                  <dt className="text-sm text-navy-700 font-medium">{item.label}</dt>
                  <dd className="text-sm font-bold text-navy-900 tabular-nums">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
