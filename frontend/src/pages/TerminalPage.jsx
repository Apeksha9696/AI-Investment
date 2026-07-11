import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, FlaskConical, Search as SearchIcon, AlertTriangle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useStockData } from '../hooks/useStockData';
import { useResearchReport } from '../hooks/useResearchReport';
import { classNames } from '../utils/formatters';

import QuoteHeader from '../components/financials/QuoteHeader';
import PriceChart from '../components/financials/PriceChart';
import KeyStatsGrid from '../components/financials/KeyStatsGrid';
import FinancialStatementsTable from '../components/financials/FinancialStatementsTable';
import CompanyProfileCard from '../components/financials/CompanyProfileCard';
import NewsFeed from '../components/financials/NewsFeed';
import GenerateReportPanel from '../components/research/GenerateReportPanel';
import EmptyState from '../components/common/EmptyState';
import GlassCard from '../components/common/GlassCard';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LineChart },
  { key: 'research', label: 'AI Research', icon: FlaskConical },
];

function WelcomePanel() {
  const { recentSearches, selectCompany } = useAppContext();
  return (
    <GlassCard className="max-w-xl mx-auto mt-12">
      <EmptyState
        icon={SearchIcon}
        title="Start Your Investment Research"
        description="Search any public company by name or ticker to access live financial data, news coverage, and AI-powered investment analysis."
      />
      {recentSearches.length > 0 && (
        <div className="border-t border-navy-100 pt-5 px-3 pb-3">
          <p className="text-[11px] uppercase tracking-wide text-navy-600 font-bold mb-3 px-2">
            Recent Searches
          </p>
          <div className="flex flex-wrap gap-2 px-2">
            {recentSearches.map((item) => (
              <button
                key={item.symbol}
                onClick={() => selectCompany(item.symbol, item.name)}
                className="text-xs font-mono font-bold px-3 py-1.5 rounded-lg bg-brand-100 text-brand-700 hover:bg-brand-200 transition-colors shadow-sm"
              >
                {item.symbol}
              </button>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}

export default function TerminalPage() {
  const { activeSymbol, pushToast } = useAppContext();
  const [activeTab, setActiveTab] = useState('overview');
  const stock = useStockData(activeSymbol);
  const research = useResearchReport(activeSymbol);

  // Hooks capture request failures in `error` state, but nothing was ever
  // surfacing them to the user — so a dead/unreachable backend just looked
  // like an empty page. Toast on any market-data or report failure instead.
  useEffect(() => {
    if (stock.error) pushToast(stock.error, 'rose');
  }, [stock.error, pushToast]);

  useEffect(() => {
    if (research.error) pushToast(research.error, 'rose');
  }, [research.error, pushToast]);

  if (!activeSymbol) return <WelcomePanel />;

  if (stock.error && !stock.isLoading && !stock.quote) {
    return (
      <GlassCard className="max-w-xl mx-auto mt-10">
        <EmptyState
          icon={AlertTriangle}
          tone="rose"
          title="Unable to Load Market Data"
          description={stock.error}
          action={
            <button
              onClick={stock.refetch}
              className="text-sm font-bold px-5 py-2.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-all shadow-lg"
            >
              Try Again
            </button>
          }
        />
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <QuoteHeader quote={stock.quote} details={stock.details} isLoading={stock.isLoading} />

      <div className="flex gap-1 bg-navy-100 rounded-xl p-1.5 w-fit shadow-sm">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={classNames(
                'flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-all',
                activeTab === tab.key ? 'bg-white text-brand-700 shadow-md' : 'text-navy-600 hover:text-navy-900'
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <PriceChart
                  history={stock.history}
                  range={stock.range}
                  onRangeChange={stock.setRange}
                  isLoading={stock.isHistoryLoading}
                  currency={stock.quote?.currency}
                />
                <FinancialStatementsTable financials={stock.financials} isLoading={stock.isLoading} />
              </div>
              <div className="space-y-6">
                <CompanyProfileCard details={stock.details} isLoading={stock.isLoading} />
                <NewsFeed news={stock.news} isLoading={stock.isLoading} />
              </div>
            </div>
            <KeyStatsGrid details={stock.details} isLoading={stock.isLoading} />
          </motion.div>
        ) : (
          <motion.div
            key="research"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <GenerateReportPanel
              symbol={activeSymbol}
              report={research.report}
              isGenerating={research.isGenerating}
              error={research.error}
              onGenerate={research.generate}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
