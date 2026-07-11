import React from 'react';
import { FileText } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import Badge from '../common/Badge';
import { SENTIMENT_TONE } from '../../constants';

export default function ExecutiveSummary({ summary, sentiment }) {
  const sentimentTone = SENTIMENT_TONE[sentiment?.rating] || 'slate';

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-navy-900 flex items-center gap-2 text-lg">
          <FileText className="w-5 h-5 text-brand-600" /> Executive Summary
        </h2>
        {sentiment?.rating && <Badge tone={sentimentTone}>{sentiment.rating} Sentiment</Badge>}
      </div>
      <p className="text-sm text-navy-800 leading-relaxed whitespace-pre-line font-medium">
        {summary}
      </p>
      {sentiment?.explanation && (
        <p className="text-xs text-navy-600 mt-4 pt-4 border-t border-navy-100 leading-relaxed font-medium">
          {sentiment.explanation}
        </p>
      )}
    </GlassCard>
  );
}
