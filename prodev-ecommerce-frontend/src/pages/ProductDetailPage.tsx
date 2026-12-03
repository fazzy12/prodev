import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  XCircle,
} from 'lucide-react';
import axiosClient, { extractApiError } from '../api/axiosClient';
import type { Product } from '../types/product';
import { useAppDispatch } from '../store';
import { addToCart } from '../store/slices/cartSlice';
import Navbar from '../components/layout/Navbar';
import CartDrawer from '../components/layout/CartDrawer';
import ErrorBanner from '../components/common/ErrorBanner';
import Footer from "../components/layout/Footer";

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85';

const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState(FALLBACK_IMAGE);
  const [quantity, setQuantity] = useState(1);

  const loadProduct = async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get<Product>(`/products/${slug}/`);
      setProduct(res.data);
      setImgSrc(res.data.image_url || FALLBACK_IMAGE);
      setQuantity(1);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const handleAddToBag = () => {
    if (!product || !product.is_in_stock) return;
    for (let i = 0; i < quantity; i++) {
      dispatch(addToCart(product));
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <CartDrawer />

      <main className="mx-auto w-[90%] py-8">
        {/* Back Breadcrumb */}
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-caption font-bold text-moss transition-colors hover:text-moss-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Hair Catalog
        </Link>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 gap-8 rounded-card border border-ink/10 bg-white p-6 md:grid-cols-2 lg:p-10">
            <div className="aspect-[4/5] w-full animate-pulse rounded-xl bg-cream" />
            <div className="space-y-4 py-4">
              <div className="h-6 w-32 animate-pulse rounded-pill bg-mint" />
              <div className="h-10 w-3/4 animate-pulse rounded bg-cream" />
              <div className="h-8 w-28 animate-pulse rounded bg-cream" />
              <div className="h-28 w-full animate-pulse rounded bg-cream" />
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <ErrorBanner message={error} onRetry={loadProduct} />
        )}

        {/* Product Detail Content */}
        {!loading && !error && product && (
          <div className="grid grid-cols-1 gap-10 rounded-card border border-ink/10 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-10">
            {/* Left: Product Image */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-xl bg-cream">
                <img
                  src={imgSrc}
                  alt={product.name}
                  onError={() => setImgSrc(FALLBACK_IMAGE)}
                  className="aspect-[4/5] w-full object-cover"
                />
                {!product.is_in_stock && (
                  <span className="absolute right-4 top-4 rounded-pill bg-coral px-3.5 py-1 text-caption font-bold text-white shadow-sm">
                    Sold Out
                  </span>
                )}
              </div>
            </div>

            {/* Right: Specifications, Quantity & Add to Bag */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                {/* Category + Rating Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block rounded-pill bg-mint px-3.5 py-1 text-caption font-bold text-moss-dark">
                    {product.category_name}
                  </span>

                  <div className="flex items-center gap-1 text-caption font-semibold text-ink/70">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="h-4 w-4 fill-sun text-sun" />
                      ))}
                    </div>
                    <span className="ml-1 font-bold text-ink">4.9</span>
                    <span>(Verified Buyers)</span>
                  </div>
                </div>

                {/* Title */}
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  {product.name}
                </h1>

                {/* Price */}
                <p className="mt-4 text-3xl font-extrabold text-moss">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(Number(product.price))}
                </p>

                {/* Stock Status Pill */}
                <div className="mt-4">
                  {product.is_in_stock ? (
                    <span className="inline-flex items-center gap-1.5 rounded-pill bg-mint px-3.5 py-1 text-caption font-semibold text-moss-dark">
                      <CheckCircle2 className="h-4 w-4 text-moss" />
                      In Stock ({product.stock_quantity} units ready to
                      dispatch)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-pill bg-coral/15 px-3.5 py-1 text-caption font-semibold text-coral">
                      <XCircle className="h-4 w-4" />
                      Currently Sold Out
                    </span>
                  )}
                </div>

                {/* Description */}
                <div className="mt-6 border-t border-ink/10 pt-6">
                  <h2 className="text-title">
                    Hair Details &amp; Specifications
                  </h2>
                  <p className="mt-2.5 leading-relaxed text-ink/75">
                    {product.description}
                  </p>
                </div>

                {/* Quantity Selector + Add to Bag CTA */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  {product.is_in_stock && (
                    <div className="inline-flex h-12 items-center justify-between rounded-xl border border-ink/20 bg-cream px-2 sm:w-36">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="p-2 text-ink hover:text-moss"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-[15px] font-extrabold text-ink">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) =>
                            Math.min(product.stock_quantity, q + 1),
                          )
                        }
                        aria-label="Increase quantity"
                        className="p-2 text-ink hover:text-moss"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={!product.is_in_stock}
                    onClick={handleAddToBag}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-moss px-6 text-[15px] font-bold text-white shadow-sm transition-colors hover:bg-moss-dark disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/50"
                  >
                    <ShoppingBag className="h-5 w-5" />
                    {product.is_in_stock
                      ? `Add to Bag · $${(Number(product.price) * quantity).toFixed(2)}`
                      : "Currently Sold Out"}
                  </button>
                </div>
              </div>

              {/* Luxe Moss Guarantees */}
              <div className="mt-8 grid grid-cols-1 gap-3 rounded-xl border border-ink/10 bg-cream p-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                  <div className="text-caption">
                    <span className="block font-bold text-ink">
                      100% Single-Donor Raw
                    </span>
                    <span className="text-ink/65">
                      Cuticle-aligned &amp; tangle-free
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Flame className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                  <div className="text-caption">
                    <span className="block font-bold text-ink">
                      Bleach &amp; Heat Safe
                    </span>
                    <span className="text-ink/65">
                      Lifts cleanly up to #613 blonde
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                  <div className="text-caption">
                    <span className="block font-bold text-ink">
                      Pre-Plucked Natural Finish
                    </span>
                    <span className="text-ink/65">
                      Seamless melt on all skin tones
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                  <div className="text-caption">
                    <span className="block font-bold text-ink">
                      Free Express Shipping
                    </span>
                    <span className="text-ink/65">On all orders over $250</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetailPage;