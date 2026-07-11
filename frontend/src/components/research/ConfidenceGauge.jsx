import React from 'react';
import { motion } from 'framer-motion';
import { SCORE_BANDS } from '../../constants';
import { toneForScore } from '../../utils/formatters';

const TONE_HEX = {
  emerald: '#10b981',
  brand: '#1e40af',
  amber: '#f59e0b',
  rose: '#f43f5e',
};

/**
 * Semi-circular gauge for the AI's investment score. Chosen over a plain
 * number because the score is a synthesis of several weighted factors —
 * a dial reads as "a needle landed here after weighing evidence," which
 * matches what the LangGraph pipeline actually does.
 */
export default function ConfidenceGauge({ score }) {
  const band = toneForScore(score, SCORE_BANDS);
  const color = TONE_HEX[band.tone];

  const radius = 70;
  const circumference = Math.PI * radius; // half circle
  const progress = Math.max(0, Math.min(100, score)) / 100;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[180px] h-[100px]">
        <svg viewBox="0 0 180 100" className="w-full h-full overflow-visible">
          <path
            d="M 20 90 A 70 70 0 0 1 160 90"
            fill="none"
            stroke="#d1ddeb"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <motion.path
            d="M 20 90 A 70 70 0 0 1 160 90"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="font-display text-4xl font-bold text-navy-900 tabular-nums">
            {score}
          </span>
          <span className="text-[11px] text-navy-600 font-semibold -mt-1">/ 100</span>
        </div>
      </div>
      <p className="text-sm font-bold mt-3" style={{ color }}>
        {band.label} Conviction
      </p>
    </div>
  );
}
