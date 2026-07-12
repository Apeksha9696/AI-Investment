import React from 'react';
import { Newspaper, ExternalLink } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import { SkeletonText } from '../common/Skeleton';
import EmptyState from '../common/EmptyState';
import { formatRelativeTime } from '../../utils/formatters';

export default function NewsFeed({ news, isLoading }) {
  return (
    <GlassCard>
      <h2 className="font-display font-bold text-navy-900 mb-5 flex items-center gap-2 text-lg">
        <Newspaper className="w-5 h-5 text-brand-600" /> Latest News & Coverage
      </h2>

      {isLoading ? (
        <SkeletonText lines={5} />
      ) : !news?.length ? (
        <EmptyState
          icon={Newspaper}
          title="No recent coverage"
          description="No news articles were found for this company."
        />
      ) : (
        <ul className="divide-y divide-navy-100">
          {news.map((item) => (
            <li key={item.uuid}>
              <a
                href={item.link}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start justify-between gap-3 py-4 first:pt-0 last:pb-0 hover:bg-brand-50/50 px-2 -mx-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900 group-hover:text-brand-700 transition-colors leading-snug">
                    {item.title}
                  </p>
                  <p className="text-xs text-navy-600 mt-2 font-medium">
                    {item.publisher?.name ?? item.publisher} · {formatRelativeTime(item.providerPublishTime)}
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-navy-400 group-hover:text-brand-600 shrink-0 mt-1 transition-colors" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
