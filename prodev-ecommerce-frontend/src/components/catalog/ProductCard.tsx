import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import type { Product } from '../../types/product';

interface ProductCardProps {
  product: Product;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80';

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [imgSrc, setImgSrc] = useState(product.image_url || FALLBACK_IMAGE);

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(product.price));

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-card border border-ink/10 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-moss/40 hover:shadow-md"
    >
      {/* Image Wrapper */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream">
        <img
          src={imgSrc}
          alt={product.name}
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Category Pill */}
        <span className="absolute left-3 top-3 rounded-pill bg-mint/95 px-3 py-1 text-[12px] font-bold text-moss-dark backdrop-blur-sm">
          {product.category_name}
        </span>

        {/* Stock Status Badge */}
        {!product.is_in_stock && (
          <span className="absolute right-3 top-3 rounded-pill bg-coral px-3 py-1 text-[12px] font-bold text-white shadow-sm">
            Sold Out
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="text-title line-clamp-2 transition-colors group-hover:text-moss">
            {product.name}
          </h3>
          <p className="mt-2 line-clamp-2 text-caption text-ink/65">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3.5">
          <span className="text-lg font-extrabold text-ink">
            {formattedPrice}
          </span>

          {product.is_in_stock ? (
            <span className="inline-flex items-center gap-1 rounded-pill bg-mint px-2.5 py-1 text-[12px] font-semibold text-moss-dark">
              <Sparkles className="h-3 w-3 text-moss" />
              {product.stock_quantity} in stock
            </span>
          ) : (
            <span className="text-[12px] font-semibold text-coral">
              Out of stock
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;