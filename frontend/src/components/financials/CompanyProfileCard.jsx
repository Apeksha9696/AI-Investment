import React, { useState } from 'react';
import { Building2, MapPin, Users, Globe } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import { SkeletonText } from '../common/Skeleton';
import { formatNumber } from '../../utils/formatters';

export default function CompanyProfileCard({ details, isLoading }) {
  const [expanded, setExpanded] = useState(false);

  if (isLoading || !details) {
    return (
      <GlassCard>
        <SkeletonText lines={5} />
      </GlassCard>
    );
  }

  const description = details.description || 'No company description available.';
  const isLong = description.length > 280;
  const shown = expanded || !isLong ? description : `${description.slice(0, 280)}…`;

  return (
    <GlassCard>
      <h2 className="font-display font-bold text-navy-900 mb-4 flex items-center gap-2 text-lg">
        <Building2 className="w-5 h-5 text-brand-600" /> Company Profile
      </h2>
      <p className="text-sm text-navy-800 leading-relaxed font-medium">
        {shown}{' '}
        {isLong && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-brand-600 font-bold hover:text-brand-700"
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </p>

      <div className="flex flex-wrap gap-x-6 gap-y-3 mt-6 pt-5 border-t border-navy-100 text-sm text-navy-700">
        {details.city && (
          <span className="flex items-center gap-2 font-medium">
            <MapPin className="w-4 h-4 text-brand-600" />
            {details.city}{details.country ? `, ${details.country}` : ''}
          </span>
        )}
        {details.employees && (
          <span className="flex items-center gap-2 font-medium">
            <Users className="w-4 h-4 text-brand-600" />
            {formatNumber(details.employees)} employees
          </span>
        )}
        {details.website && details.website !== 'N/A' && (
          <a
            href={details.website}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-brand-600 hover:text-brand-700 font-bold"
          >
            <Globe className="w-4 h-4" />
            Website
          </a>
        )}
      </div>
    </GlassCard>
  );
}
