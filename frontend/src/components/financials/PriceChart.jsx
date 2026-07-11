import React, { useMemo } from 'react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import GlassCard from '../common/GlassCard';
import Skeleton from '../common/Skeleton';
import { CHART_RANGES } from '../../constants';
import { formatPrice, classNames } from '../../utils/formatters';

function ChartTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-lg px-3 py-2 text-xs shadow-lg border border-navy-100">
      <p className="text-navy-600 mb-0.5 font-medium">{label}</p>
      <p className="font-bold text-navy-900">{formatPrice(payload[0].value, currency)}</p>
    </div>
  );
}

export default function PriceChart({ history, range, onRangeChange, isLoading, currency = 'USD' }) {
  const isPositiveTrend = useMemo(() => {
    if (!history?.length) return true;
    return history[history.length - 1].close >= history[0].close;
  }, [history]);

  const strokeColor = isPositiveTrend ? '#10b981' : '#f43f5e';
  const gradientId = isPositiveTrend ? 'priceGradientUp' : 'priceGradientDown';

  return (
    <GlassCard padding="p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display font-bold text-navy-900 text-lg">Price History</h2>
        <div className="flex gap-1 bg-navy-100 rounded-lg p-1 shadow-sm">
          {CHART_RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => onRangeChange(r.value)}
              className={classNames(
                'px-3 py-1.5 text-xs font-bold rounded-md transition-all',
                range === r.value ? 'bg-white text-brand-700 shadow-md' : 'text-navy-600 hover:text-navy-900'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : !history?.length ? (
        <div className="h-64 flex items-center justify-center text-sm text-navy-600 font-medium">
          No price history available.
        </div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#dfe7f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#6b7c93' }}
                axisLine={false}
                tickLine={false}
                minTickGap={40}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 11, fill: '#6b7c93' }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip content={<ChartTooltip currency={currency} />} />
              <Area
                type="monotone"
                dataKey="close"
                stroke={strokeColor}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}
