import React, { useState } from 'react';
import GlassCard from '../common/GlassCard';
import { SkeletonText } from '../common/Skeleton';
import { formatCompactCurrency, formatMonthYear, classNames } from '../../utils/formatters';

const STATEMENT_TABS = [
  {
    key: 'incomeStatement',
    label: 'Income Statement',
    rows: [
      { key: 'totalRevenue', label: 'Total Revenue' },
      { key: 'grossProfit', label: 'Gross Profit' },
      { key: 'operatingIncome', label: 'Operating Income' },
      { key: 'ebit', label: 'EBIT' },
      { key: 'netIncome', label: 'Net Income' },
    ],
  },
  {
    key: 'balanceSheet',
    label: 'Balance Sheet',
    rows: [
      { key: 'totalAssets', label: 'Total Assets' },
      { key: 'totalLiabilities', label: 'Total Liabilities' },
      { key: 'totalStockholderEquity', label: "Shareholders' Equity" },
      { key: 'cash', label: 'Cash' },
      { key: 'longTermDebt', label: 'Long-Term Debt' },
    ],
  },
  {
    key: 'cashFlow',
    label: 'Cash Flow',
    rows: [
      { key: 'operatingCashflow', label: 'Operating Cash Flow' },
      { key: 'investingCashflow', label: 'Investing Cash Flow' },
      { key: 'financingCashflow', label: 'Financing Cash Flow' },
      { key: 'capitalExpenditures', label: 'Capital Expenditures' },
      { key: 'freeCashFlow', label: 'Free Cash Flow' },
    ],
  },
];

export default function FinancialStatementsTable({ financials, isLoading }) {
  const [activeTab, setActiveTab] = useState(STATEMENT_TABS[0].key);

  if (isLoading || !financials) {
    return (
      <GlassCard>
        <SkeletonText lines={6} />
      </GlassCard>
    );
  }

  const tab = STATEMENT_TABS.find((t) => t.key === activeTab);
  const periods = financials[activeTab] || [];

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display font-bold text-navy-900 text-lg">Financial Statements</h2>
        <div className="flex gap-1 bg-navy-100 rounded-lg p-1 shadow-sm">
          {STATEMENT_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={classNames(
                'px-3 py-1.5 text-xs font-bold rounded-md transition-all whitespace-nowrap',
                activeTab === t.key ? 'bg-white text-brand-700 shadow-md' : 'text-navy-600 hover:text-navy-900'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {!periods.length ? (
        <p className="text-sm text-navy-600 py-8 text-center font-medium">No statement data available.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-100">
                <th className="text-left font-bold text-navy-600 pb-3 pr-4">Line Item</th>
                {periods.map((period) => (
                  <th key={period.date} className="text-right font-bold text-navy-600 pb-3 pl-4 whitespace-nowrap">
                    {formatMonthYear(period.date)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tab.rows.map((row) => (
                <tr key={row.key} className="border-b border-navy-50 last:border-0 hover:bg-brand-50/50 transition-colors">
                  <td className="py-3 pr-4 text-navy-700 font-medium">{row.label}</td>
                  {periods.map((period) => (
                    <td key={period.date} className="py-3 pl-4 text-right font-bold text-navy-900 tabular-nums whitespace-nowrap">
                      {formatCompactCurrency(period[row.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </GlassCard>
  );
}
