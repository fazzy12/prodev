import React, { useEffect, useState } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import { resetFilters, setFilters } from '../../store/slices/productsSlice';

const FilterSidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items: categories, status: categoriesStatus } = useAppSelector(
    (state) => state.categories
  );
  const filters = useAppSelector((state) => state.products.filters);

  const [minPrice, setMinPrice] = useState(filters.min_price);
  const [maxPrice, setMaxPrice] = useState(filters.max_price);

  // Sync local price inputs when filters are reset globally
  useEffect(() => {
    setMinPrice(filters.min_price);
    setMaxPrice(filters.max_price);
  }, [filters.min_price, filters.max_price]);

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(
      setFilters({
        min_price: minPrice.trim(),
        max_price: maxPrice.trim(),
      })
    );
  };

  const hasActiveFilters = Boolean(
    filters.category ||
      filters.min_price ||
      filters.max_price ||
      filters.in_stock ||
      filters.search ||
      filters.ordering
  );

  return (
    <aside className="space-y-6 rounded-card border border-ink/10 bg-white p-6 shadow-sm">
      {/* Header + Clear All */}
      <div className="flex items-center justify-between border-b border-ink/10 pb-4">
        <h2 className="text-title">Filter Catalog</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => dispatch(resetFilters())}
            className="inline-flex items-center gap-1.5 text-caption font-semibold text-coral hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear All
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="mb-3 text-caption font-bold uppercase tracking-wider text-ink/60">
          Hair Category
        </h3>
        {categoriesStatus === 'loading' ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-9 animate-pulse rounded-xl bg-cream"
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 lg:flex-col">
            <button
              type="button"
              onClick={() => dispatch(setFilters({ category: '' }))}
              className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-caption font-semibold transition-colors ${
                filters.category === ''
                  ? 'bg-moss text-white'
                  : 'bg-cream text-ink hover:bg-mint'
              }`}
            >
              <span>All Hair</span>
              {filters.category === '' && <Check className="h-4 w-4" />}
            </button>

            {categories.map((category) => {
              const isSelected = filters.category === category.slug;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => dispatch(setFilters({ category: category.slug }))}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-caption font-semibold transition-colors ${
                    isSelected
                      ? 'bg-moss text-white'
                      : 'bg-cream text-ink hover:bg-mint'
                  }`}
                >
                  <span>{category.name}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Price Range Filter */}
      <form onSubmit={handlePriceApply} className="border-t border-ink/10 pt-5">
        <h3 className="mb-3 text-caption font-bold uppercase tracking-wider text-ink/60">
          Price Range ($)
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Min Price
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              step="1"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ($)"
              className="w-full rounded-xl border border-ink/15 bg-cream px-3 py-2 text-caption font-semibold text-ink placeholder:text-ink/45 focus:border-moss focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Max Price
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              step="1"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ($)"
              className="w-full rounded-xl border border-ink/15 bg-cream px-3 py-2 text-caption font-semibold text-ink placeholder:text-ink/45 focus:border-moss focus:bg-white focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="mt-3 w-full rounded-xl bg-mint px-4 py-2 text-caption font-bold text-moss-dark transition-colors hover:bg-moss hover:text-white"
        >
          Apply Price
        </button>
      </form>

      {/* Availability Toggle */}
      <div className="border-t border-ink/10 pt-5">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <div>
            <span className="block text-[15px] font-semibold text-ink">
              In Stock Only
            </span>
            <span className="block text-caption text-ink/60">
              Hide sold-out units
            </span>
          </div>
          <input
            type="checkbox"
            checked={filters.in_stock}
            onChange={(e) => dispatch(setFilters({ in_stock: e.target.checked }))}
            className="h-5 w-5 rounded border-ink/25 text-moss focus:ring-moss"
          />
        </label>
      </div>
    </aside>
  );
};

export default FilterSidebar;