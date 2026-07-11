import React from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import GlassCard from '../common/GlassCard';

const VARIANTS = {
  risk: {
    icon: ShieldAlert,
    title: 'Risk Factors',
    iconClasses: 'text-rose-500 bg-rose-50',
    markerClasses: 'bg-rose-400',
  },
  opportunity: {
    icon: Sparkles,
    title: 'Growth Opportunities',
    iconClasses: 'text-emerald-500 bg-emerald-50',
    markerClasses: 'bg-emerald-400',
  },
};

export default function RiskOpportunityList({ type, items }) {
  const variant = VARIANTS[type];
  const Icon = variant.icon;

  return (
    <GlassCard>
      <h2 className="font-display font-bold text-navy-900 mb-5 flex items-center gap-3 text-lg">
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm ${variant.iconClasses}`}>
          <Icon className="w-5 h-5" />
        </span>
        {variant.title}
      </h2>

      {!items?.length ? (
        <p className="text-sm text-navy-600 font-medium">No items identified in this category.</p>
      ) : (
        <ul className="space-y-4">
          {items.map((item, index) => (
            <li key={index} className="flex gap-3">
              <span className={`w-2 h-2 rounded-full mt-2.5 shrink-0 ${variant.markerClasses}`} />
              <div>
                <p className="text-sm font-bold text-navy-900">{item.title}</p>
                <p className="text-sm text-navy-700 mt-1 leading-relaxed font-medium">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
