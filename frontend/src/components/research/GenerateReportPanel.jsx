import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, AlertTriangle, FlaskConical } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import RecommendationBanner from './RecommendationBanner';
import ExecutiveSummary from './ExecutiveSummary';
import RiskOpportunityList from './RiskOpportunityList';

const PIPELINE_STEPS = [
  'Reading company profile',
  'Pulling financial statements',
  'Scanning latest news',
  'Scoring sentiment',
  'Weighing risks & opportunities',
  'Drafting recommendation',
];

function PipelineProgress() {
  return (
    <GlassCard>
      <div className="flex flex-col items-center py-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-brand-100 flex items-center justify-center mb-5 shadow-sm">
          <FlaskConical className="w-7 h-7 text-brand-600 animate-pulse-slow" />
        </div>
        <p className="font-display font-bold text-navy-900 text-lg">Analyzing Company Data…</p>
        <p className="text-sm text-navy-600 mt-2 mb-6 font-medium">
          The AI agent is processing company information and generating insights.
        </p>
        <ul className="text-left space-y-3 w-full max-w-xs">
          {PIPELINE_STEPS.map((step, i) => (
            <motion.li
              key={step}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.15 }}
              className="flex items-center gap-3 text-sm text-navy-700 font-medium"
            >
              <span className="w-2 h-2 rounded-full bg-brand-600 shrink-0" />
              {step}
            </motion.li>
          ))}
        </ul>
      </div>
    </GlassCard>
  );
}

export default function GenerateReportPanel({ symbol, report, isGenerating, error, onGenerate }) {
  if (isGenerating) return <PipelineProgress />;

  if (error) {
    return (
      <GlassCard>
        <EmptyState
          icon={AlertTriangle}
          tone="rose"
          title="Report generation failed"
          description={error}
          action={
            <Button variant="secondary" onClick={onGenerate}>
              Try again
            </Button>
          }
        />
      </GlassCard>
    );
  }

  if (!report) {
    return (
      <GlassCard>
        <EmptyState
          icon={Sparkles}
          title="Generate an AI investment report"
          description={`Run the full research pipeline on ${symbol} — sentiment, risks, opportunities, and a scored recommendation.`}
          action={
            <Button icon={Sparkles} onClick={onGenerate}>
              Generate Report
            </Button>
          }
        />
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <RecommendationBanner
        recommendation={report.recommendation}
        investmentScore={report.investmentScore}
        companyName={report.companyName}
      />
      <ExecutiveSummary summary={report.summary} sentiment={report.sentiment} />
      <div className="grid md:grid-cols-2 gap-6">
        <RiskOpportunityList type="risk" items={report.risks} />
        <RiskOpportunityList type="opportunity" items={report.opportunities} />
      </div>
      <div className="flex justify-end">
        <Button variant="ghost" icon={Sparkles} onClick={onGenerate}>
          Regenerate report
        </Button>
      </div>
    </div>
  );
}
