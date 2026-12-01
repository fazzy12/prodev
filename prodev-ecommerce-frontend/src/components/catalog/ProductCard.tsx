import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Check } from 'lucide-react';
import type { Product } from '../../types/product';
import { useAppDispatch } from '../../store';
import { addToCart } from '../../store/slices/cartSlice';

interface ProductCardProps {
  product: Product;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80';

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const dispatch = useAppDispatch();
  const [imgSrc, setImgSrc] = useState(product.image_url || FALLBACK_IMAGE);
  const [justAdded, setJustAdded] = useState(false);

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(product.price));

  const isLowStock =
    product.is_in_stock && product.stock_quantity > 0 && product.stock_quantity <= 8;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.is_in_stock) return;
    dispatch(addToCart(product));
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-card border border-ink/10 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-moss/40 hover:shadow-md">
      {/* Clickable Image Area */}
      <Link
        to={`/products/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-cream"
      >
        <img
          src={imgSrc}
          alt={product.name}
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Category Badge */}
        <span className="absolute left-3 top-3 rounded-pill bg-mint/95 px-3 py-1 text-[11px] font-bold text-moss-dark backdrop-blur-xs">
          {product.category_name}
        </span>

        {/* Scarcity / Out-of-Stock Badge */}
        {!product.is_in_stock ? (
          <span className="absolute right-3 top-3 rounded-pill bg-coral px-3 py-1 text-[11px] font-bold text-white shadow-sm">
            Sold Out
          </span>
        ) : (
          isLowStock && (
            <span className="absolute right-3 top-3 rounded-pill bg-sun px-3 py-1 text-[11px] font-extrabold text-ink shadow-sm">
              Only {product.stock_quantity} left
            </span>
          )
        )}
      </Link>

      {/* Product Info + Conversion Action */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Social Proof Rating Row */}
          <div className="mb-1.5 flex items-center gap-1 text-[12px] font-semibold text-ink/70">
            <div className="flex items-center text-sun">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="h-3.5 w-3.5 fill-sun text-sun" />
              ))}
            </div>
            <span>4.9</span>
            <span className="text-ink/40">· 100% Virgin</span>
          </div>

          <Link to={`/products/${product.slug}`}>
            <h3 className="text-title line-clamp-2 transition-colors group-hover:text-moss">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-caption text-ink/60">
            {product.description}
          </p>
        </div>

        {/* Price + Quick Add CTA */}
        <div className="mt-4 border-t border-ink/10 pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="block text-lg font-extrabold text-ink">
                {formattedPrice}
              </span>
              <span className="text-[11px] font-medium text-ink/55">
                {product.is_in_stock ? 'Ready to ship' : 'Restocking soon'}
              </span>
            </div>

            <button
              type="button"
              disabled={!product.is_in_stock}
              onClick={handleQuickAdd}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-caption font-bold transition-colors ${
                !product.is_in_stock
                  ? 'cursor-not-allowed bg-cream text-ink/40'
                  : justAdded
                  ? 'bg-mint text-moss-dark'
                  : 'bg-moss text-white hover:bg-moss-dark'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  {product.is_in_stock ? 'Add to Bag' : 'Sold Out'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;