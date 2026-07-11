import React, { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useCompanySearch } from '../../hooks/useCompanySearch';
import { useAppContext } from '../../context/AppContext';
import SearchResultsDropdown from './SearchResultsDropdown';

/**
 * The primary entry point to the whole terminal. Combines the debounced
 * search hook with a keyboard-navigable results dropdown, and falls back
 * to recent searches when the input is empty but focused.
 */
export default function SearchBar() {
  const { query, setQuery, results, isLoading } = useCompanySearch();
  const { selectCompany, recentSearches } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef(null);

  const showRecent = isOpen && query.trim().length === 0 && recentSearches.length > 0;
  const showResults = isOpen && query.trim().length > 0;
  const list = showResults ? results : showRecent ? recentSearches : [];

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(item) {
    selectCompany(item.symbol, item.name);
    setQuery('');
    setIsOpen(false);
    setHighlightIndex(-1);
  }

  function handleKeyDown(event) {
    if (!list.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightIndex((i) => Math.min(i + 1, list.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter' && highlightIndex >= 0) {
      handleSelect(list[highlightIndex]);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlightIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search company or ticker — e.g. NVDA, Apple"
          className="lab-input w-full pl-10 pr-9 py-2.5 text-sm"
          aria-label="Search companies"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-300 hover:text-navy-600"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (showResults || showRecent) && (
        <SearchResultsDropdown
          items={list}
          isLoading={showResults && isLoading}
          highlightIndex={highlightIndex}
          onSelect={handleSelect}
          heading={showResults ? 'Results' : 'Recent'}
          emptyLabel={showResults ? 'No matching companies' : null}
        />
      )}
    </div>
  );
}
