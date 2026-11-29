import React, { useEffect, useRef, useState } from 'react';
import { Loader2, X, CheckCircle2, RotateCcw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchCategories } from '../store/slices/categoriesSlice';
import { fetchProducts, resetFilters } from '../store/slices/productsSlice';
import Navbar from '../components/layout/Navbar';
import FilterSidebar from '../components/catalog/FilterSidebar';
import SortBar from '../components/catalog/SortBar';
import ProductCard from '../components/catalog/ProductCard';
import ProductSkeleton from '../components/catalog/ProductSkeleton';
import Pagination from '../components/catalog/Pagination';
import ErrorBanner from '../components/common/ErrorBanner';

const CatalogPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    items,
    next,
    currentPage,
    viewMode,
    filters,
    status,
    isAppending,
    error,
  } = useAppSelector((state) => state.products);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const catalogTopRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Load hair categories once on mount
  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Refetch page 1 whenever filters, search, sort, or viewMode change
  useEffect(() => {
    dispatch(fetchProducts({ page: 1, append: false }));
  }, [dispatch, filters, viewMode]);

  // IntersectionObserver for Infinite Scroll mode
  useEffect(() => {
    if (viewMode !== 'infinite') return;

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (
          firstEntry.isIntersecting &&
          next !== null &&
          status !== 'loading' &&
          !isAppending
        ) {
          dispatch(fetchProducts({ page: currentPage + 1, append: true }));
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [viewMode, next, status, isAppending, currentPage, dispatch]);

  const scrollToCatalogTop = () => {
    catalogTopRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar onOpenMobileFilters={() => setMobileFiltersOpen(true)} />

      {/* Hero Banner */}
      <section className="border-b border-ink/10 bg-moss text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <span className="inline-block rounded-pill bg-moss-dark px-3.5 py-1 text-caption font-semibold text-sun">
            100% Single-Donor Raw &amp; Virgin Extensions
          </span>
          <h1 className="mt-3 text-[34px] font-extrabold leading-tight tracking-tight text-white">
            Luxury Hair Extensions, Effortlessly Matched
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-mint">
            Browse HD lace front wigs, raw Burmese &amp; Vietnamese bundles, melt-ready
            frontals, and seamless clip-ins by length, texture, and budget.
          </p>
        </div>
      </section>

      {/* Main Catalog Layout */}
      <main
        ref={catalogTopRef}
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Desktop Sidebar */}
          <div className="hidden md:col-span-4 md:block lg:col-span-3">
            <div className="sticky top-24">
              <FilterSidebar />
            </div>
          </div>

          {/* Mobile Slide-Over Filter Drawer */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden">
              <div
                className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
                onClick={() => setMobileFiltersOpen(false)}
              />
              <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-cream p-4 shadow-xl">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-title">Filters</span>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filters"
                    className="rounded-xl bg-white p-2 text-ink hover:bg-mint"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <FilterSidebar />
              </div>
            </div>
          )}

          {/* Product Grid Column */}
          <div className="md:col-span-8 lg:col-span-9">
            <SortBar />

            {/* Loading State (Initial Page Load) */}
            {status === 'loading' && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductSkeleton key={idx} />
                ))}
              </div>
            )}

            {/* Error State */}
            {status === 'failed' && error && (
              <ErrorBanner
                message={error}
                onRetry={() => dispatch(fetchProducts({ page: 1, append: false }))}
              />
            )}

            {/* Empty State */}
            {status === 'succeeded' && items.length === 0 && (
              <div className="rounded-card border border-ink/10 bg-white p-12 text-center shadow-sm">
                <h3 className="text-title">No hair products match your filters</h3>
                <p className="mx-auto mt-1.5 max-w-md text-[15px] text-ink/65">
                  Try adjusting your price range, clearing your search term, or
                  viewing all hair categories.
                </p>
                <button
                  type="button"
                  onClick={() => dispatch(resetFilters())}
                  className="btn-primary mt-5 gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset All Filters
                </button>
              </div>
            )}

            {/* Product Grid */}
            {status !== 'loading' && status !== 'failed' && items.length > 0 && (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Mode 1: Numbered Pagination */}
                {viewMode === 'pagination' && (
                  <Pagination onPageChangeScroll={scrollToCatalogTop} />
                )}

                {/* Mode 2: Infinite Scroll Sentinel & Status */}
                {viewMode === 'infinite' && (
                  <div ref={sentinelRef} className="mt-10 py-6 text-center">
                    {isAppending && (
                      <div className="inline-flex items-center gap-2.5 rounded-pill bg-white px-5 py-2.5 text-caption font-semibold text-moss shadow-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading more hair extensions...
                      </div>
                    )}

                    {!isAppending && next === null && (
                      <div className="inline-flex items-center gap-2 rounded-pill bg-mint px-4 py-2 text-caption font-semibold text-moss-dark">
                        <CheckCircle2 className="h-4 w-4 text-moss" />
                        You&apos;ve viewed all products
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CatalogPage;