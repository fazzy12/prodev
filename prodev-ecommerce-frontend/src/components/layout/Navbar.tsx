import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, Sparkles, SlidersHorizontal } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import { setFilters } from '../../store/slices/productsSlice';

interface NavbarProps {
  onOpenMobileFilters?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onOpenMobileFilters }) => {
  const dispatch = useAppDispatch();
  const reduxSearch = useAppSelector((state) => state.products.filters.search);
  const [searchInput, setSearchInput] = useState(reduxSearch);

  // Sync local input if filters are cleared externally
  useEffect(() => {
    setSearchInput(reduxSearch);
  }, [reduxSearch]);

  // 400ms debounce before updating Redux search filter
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== reduxSearch) {
        dispatch(setFilters({ search: searchInput }));
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, reduxSearch, dispatch]);

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-moss text-white">
            <Sparkles className="h-5 w-5 text-sun" />
          </span>
          <div>
            <span className="block text-lg font-extrabold tracking-tight text-ink">
              LUXE MOSS
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-widest text-ink/60">
              Raw &amp; Virgin Hair
            </span>
          </div>
        </Link>

        {/* Debounced Search Input */}
        <div className="order-3 w-full md:order-2 md:max-w-md lg:max-w-lg">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder='Search "24 inch", "body wave", "HD lace"...'
              aria-label="Search hair extensions"
              className="w-full rounded-pill border border-ink/15 bg-cream py-2.5 pl-10 pr-10 text-[15px] font-medium text-ink placeholder:text-ink/45 focus:border-moss focus:bg-white focus:outline-none focus:ring-2 focus:ring-moss/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink/50 hover:bg-mint hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Filter Button */}
        {onOpenMobileFilters && (
          <button
            type="button"
            onClick={onOpenMobileFilters}
            className="order-2 inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-cream px-3.5 py-2 text-caption font-semibold text-ink hover:bg-mint md:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-moss" />
            Filters
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;