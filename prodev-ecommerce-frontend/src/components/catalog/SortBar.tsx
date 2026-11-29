import React from 'react';
import { ArrowUpDown, LayoutGrid, Infinity as InfinityIcon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import { setFilters, setViewMode } from '../../store/slices/productsSlice';

const SortBar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, count, filters, viewMode } = useAppSelector(
    (state) => state.products
  );

  return (
    <div className="mb-6 flex flex-col justify-between gap-4 rounded-card border border-ink/10 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center">
      {/* Results Counter */}
      <p className="text-[15px] font-medium text-ink/75">
        Showing <span className="font-bold text-ink">{items.length}</span> of{' '}
        <span className="font-bold text-ink">{count}</span> hair products
      </p>

      {/* Controls: View Mode + Sort Dropdown */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Pagination vs Infinite Scroll Toggle */}
        <div
          role="group"
          aria-label="Browsing mode"
          className="inline-flex rounded-xl bg-cream p-1"
        >
          <button
            type="button"
            onClick={() => dispatch(setViewMode('pagination'))}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-caption font-semibold transition-colors ${
              viewMode === 'pagination'
                ? 'bg-moss text-white shadow-sm'
                : 'text-ink/70 hover:text-ink'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Paged
          </button>
          <button
            type="button"
            onClick={() => dispatch(setViewMode('infinite'))}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-caption font-semibold transition-colors ${
              viewMode === 'infinite'
                ? 'bg-moss text-white shadow-sm'
                : 'text-ink/70 hover:text-ink'
            }`}
          >
            <InfinityIcon className="h-3.5 w-3.5" />
            Infinite
          </button>
        </div>

        {/* Price & Arrival Sort Dropdown */}
        <div className="relative flex items-center">
          <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-moss" />
          <select
            aria-label="Sort products"
            value={filters.ordering}
            onChange={(e) => dispatch(setFilters({ ordering: e.target.value }))}
            className="rounded-xl border border-ink/15 bg-cream py-2 pl-9 pr-8 text-caption font-semibold text-ink focus:border-moss focus:bg-white focus:outline-none"
          >
            <option value="">Sort: Featured / Newest</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-created_at">Newest Arrivals</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default SortBar;