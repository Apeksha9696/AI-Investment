import React from 'react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-navy-200 py-8 bg-gradient-to-r from-white via-white to-white/95">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <p className="text-navy-700 font-semibold">Investment Terminal — AI-powered financial analysis.</p>
        <p className="text-navy-600 font-medium">Data via Yahoo Finance · News API · Reasoning by Gemini</p>
      </div>
    </footer>
  );
}
