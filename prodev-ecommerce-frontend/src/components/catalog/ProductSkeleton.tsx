import React from 'react';

const ProductSkeleton: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-card border border-ink/10 bg-white p-4 shadow-sm">
      <div className="aspect-[4/5] w-full animate-pulse rounded-xl bg-cream" />
      <div className="mt-4 space-y-2.5">
        <div className="h-4 w-3/4 animate-pulse rounded bg-cream" />
        <div className="h-3 w-full animate-pulse rounded bg-cream" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-cream" />
        <div className="mt-4 flex items-center justify-between pt-2">
          <div className="h-5 w-20 animate-pulse rounded bg-cream" />
          <div className="h-6 w-24 animate-pulse rounded-pill bg-mint/60" />
        </div>
      </div>
    </div>
  );
};

export default ProductSkeleton;