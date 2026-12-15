import React from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Sparkles } from "lucide-react";
import type { Product } from "../../types/product";
import { useAppDispatch } from "../../store";
import { addToCart } from "../../store/slices/cartSlice";
import { useCurrency } from "../../hooks/useCurrency";

interface ProductCardProps {
  product: Product;
}

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=85";

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const dispatch = useAppDispatch();
  const { formatMoney } = useCurrency();
  const hasCustomOptions =
    (product.customization_options?.option_groups?.length ?? 0) > 0;

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-card border border-ink/10 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-moss/40 hover:shadow-md">
      <div>
        <Link
          to={`/products/${product.slug}`}
          className="relative block aspect-[4/5] w-full overflow-hidden bg-cream"
        >
          <img
            src={product.image_url || FALLBACK_IMG}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          <span className="absolute left-3 top-3 rounded-pill bg-white/95 px-3 py-1 text-[11px] font-bold text-moss-dark shadow-2xs">
            {product.category_name}
          </span>

          {!product.is_in_stock && (
            <span className="absolute right-3 top-3 rounded-pill bg-coral px-3 py-1 text-[11px] font-bold text-white shadow-2xs">
              Sold Out
            </span>
          )}
        </Link>

        <div className="p-4">
          <Link
            to={`/products/${product.slug}`}
            className="line-clamp-2 text-[15px] font-extrabold leading-snug text-ink transition-colors hover:text-moss"
          >
            {product.name}
          </Link>

          <p className="mt-1.5 line-clamp-2 text-caption text-ink/65">
            {product.description}
          </p>
        </div>
      </div>

      <div className="border-t border-ink/10 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            {hasCustomOptions && (
              <span className="block text-[10px] font-bold uppercase tracking-wider text-ink/50">
                From
              </span>
            )}
            <span className="text-lg font-extrabold text-moss">
              {formatMoney(product.price)}
            </span>
          </div>

          {hasCustomOptions ? (
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center gap-1.5 rounded-pill bg-moss px-4 py-2 text-caption font-bold text-white transition-colors hover:bg-moss-dark"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Customize
            </Link>
          ) : (
            <button
              type="button"
              disabled={!product.is_in_stock}
              onClick={() => dispatch(addToCart(product))}
              className="inline-flex items-center gap-1.5 rounded-pill bg-moss px-4 py-2 text-caption font-bold text-white transition-colors hover:bg-moss-dark disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/50"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {product.is_in_stock ? "Add" : "Sold Out"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
