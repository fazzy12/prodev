import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchProducts } from '../../store/slices/productsSlice';

interface PaginationProps {
  onPageChangeScroll?: () => void;
}

const Pagination: React.FC<PaginationProps> = ({ onPageChangeScroll }) => {
  const dispatch = useAppDispatch();
  const { count, pageSize, currentPage, next, previous, status } = useAppSelector(
    (state) => state.products
  );

  const totalPages = Math.ceil(count / pageSize);

  if (totalPages <= 1) return null;

  const handlePageSelect = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage || status === 'loading') {
      return;
    }
    dispatch(fetchProducts({ page, append: false }));
    onPageChangeScroll?.();
  };

  // compact page number list (supports large catalogs cleanly)
  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];

    if (currentPage > 3) {
      pages.push('ellipsis');
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push('ellipsis');
    }

    pages.push(totalPages);
    return pages;
  };

  return (
    <nav
      aria-label="Catalog pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      {/* Previous Button */}
      <button
        type="button"
        disabled={!previous || status === 'loading'}
        onClick={() => handlePageSelect(currentPage - 1)}
        className="inline-flex items-center gap-1 rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption font-semibold text-ink transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </button>

      {/* Numbered Page Pills */}
      <div className="flex items-center gap-1.5">
        {getPageNumbers().map((item, idx) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-caption font-semibold text-ink/45"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => handlePageSelect(item)}
              aria-current={item === currentPage ? 'page' : undefined}
              className={`h-10 min-w-[40px] rounded-xl px-3 text-caption font-bold transition-colors ${
                item === currentPage
                  ? 'bg-moss text-white shadow-sm'
                  : 'border border-ink/15 bg-white text-ink hover:bg-mint'
              }`}
            >
              {item}
            </button>
          )
        )}
      </div>

      {/* Next Button */}
      <button
        type="button"
        disabled={!next || status === 'loading'}
        onClick={() => handlePageSelect(currentPage + 1)}
        className="inline-flex items-center gap-1 rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption font-semibold text-ink transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
};

export default Pagination;