import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import ConfidenceGauge from './ConfidenceGauge';
import { RECOMMENDATION_TONE } from '../../constants';
import { classNames } from '../../utils/formatters';

const RATING_META = {
  BUY: { icon: TrendingUp, classes: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  HOLD: { icon: Minus, classes: 'text-amber-700 bg-amber-50 border-amber-200' },
  SELL: { icon: TrendingDown, classes: 'text-rose-700 bg-rose-50 border-rose-200' },
};

export default function RecommendationBanner({ recommendation, investmentScore, companyName }) {
  const rating = recommendation?.rating?.toUpperCase() || 'HOLD';
  const meta = RATING_META[rating] || RATING_META.HOLD;
  const Icon = meta.icon;

  return (
    <GlassCard className="relative overflow-hidden border-l-4 border-l-brand-600">
      <div className="grid sm:grid-cols-[1fr_auto] gap-6 items-center">
        <div>
          <div
            className={classNames(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-bold tracking-wide mb-3 shadow-sm',
              meta.classes
            )}
          >
            <Icon className="w-5 h-5" />
            {rating}
          </div>
          <p className="text-sm text-navy-700 mb-2">
            AI recommendation for <span className="font-bold text-navy-900">{companyName}</span>
          </p>
          <p className="font-display text-xl font-bold text-navy-900">
            {recommendation?.action}
          </p>
        </div>
        <ConfidenceGauge score={investmentScore} />
      </div>

      {recommendation?.memo && (
        <div className="mt-6 pt-6 border-t border-navy-100">
          <p className="text-[11px] uppercase tracking-wide text-navy-600 font-bold mb-3">
            Research Memo
          </p>
          <p className="text-sm text-navy-800 leading-relaxed whitespace-pre-line font-medium">
            {recommendation.memo}
          </p>
        </div>
      )}
    </GlassCard>
  );
}
