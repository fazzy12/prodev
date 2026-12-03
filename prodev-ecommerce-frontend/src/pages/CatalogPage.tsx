import React, { useEffect, useRef, useState } from "react";
import {
  Loader2,
  X,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
  Flame,
  ArrowRight,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchCategories } from "../store/slices/categoriesSlice";
import {
  fetchProducts,
  resetFilters,
  setFilters,
} from "../store/slices/productsSlice";
import Navbar from "../components/layout/Navbar";
import CartDrawer from "../components/layout/CartDrawer";
import FilterSidebar from "../components/catalog/FilterSidebar";
import SortBar from "../components/catalog/SortBar";
import ProductCard from "../components/catalog/ProductCard";
import ProductSkeleton from "../components/catalog/ProductSkeleton";
import Pagination from "../components/catalog/Pagination";
import ErrorBanner from "../components/common/ErrorBanner";
import Footer from "../components/layout/Footer";

const HERO_SLIDES = [
  {
    tabLabel: "Nature's Crown",
    eyebrow: "NATURE'S WIG SHOP · 100% UNPROCESSED VIRGIN HAIR",
    line1: "ELEVATE YOUR",
    line2: "CROWN",
    accent: "Naturally",
    ctaText: "Shop All Extensions",
    categorySlug: "",
    image:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1600&q=85",
  },
  {
    tabLabel: "HD Lace Collection",
    eyebrow: "UNDETECTABLE 13X4 & 13X6 MELT-READY LACE",
    line1: "EFFORTLESS",
    line2: "GLUELESS",
    accent: "Luxury",
    ctaText: "Shop Lace Front Wigs",
    categorySlug: "lace-front-wigs",
    image:
      "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1600&q=85",
  },
];

const CatalogPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.categories.items);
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
  const [heroSlide, setHeroSlide] = useState(0);

  const catalogTopRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({ page: 1, append: false }));
  }, [dispatch, filters, viewMode]);

  useEffect(() => {
    if (viewMode !== "infinite") return;

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (
          firstEntry.isIntersecting &&
          next !== null &&
          status !== "loading" &&
          !isAppending
        ) {
          dispatch(fetchProducts({ page: currentPage + 1, append: true }));
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [viewMode, next, status, isAppending, currentPage, dispatch]);

  const scrollToCatalogTop = () => {
    catalogTopRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleHeroCta = (categorySlug: string) => {
    dispatch(setFilters({ category: categorySlug }));
    scrollToCatalogTop();
  };

  const currentHero = HERO_SLIDES[heroSlide];

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar onOpenMobileFilters={() => setMobileFiltersOpen(true)} />
      <CartDrawer />

      {/* 90% Width Editorial Hero Banner */}
      <section className="mx-auto w-[90%] pt-6">
        <div className="relative h-[480px] w-full overflow-hidden rounded-card bg-ink sm:h-[560px]">
          <img
            src={currentHero.image}
            alt="Luxe Moss Hair Nature's Wig Shop"
            className="h-full w-full object-cover object-center opacity-80 transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-moss-dark/45 to-ink/35" />

          {/* Center Stacked Headline + Primary Shop CTA */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-mint sm:text-[13px]">
              {currentHero.eyebrow}
            </span>

            <h1 className="mt-3 text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl">
              {currentHero.line1}
              <span className="block">{currentHero.line2}</span>
            </h1>

            <span className="-mt-3 font-script text-5xl font-bold text-coral drop-shadow sm:-mt-5 sm:text-7xl">
              {currentHero.accent}
            </span>

            <button
              type="button"
              onClick={() => handleHeroCta(currentHero.categorySlug)}
              className="mt-5 inline-flex items-center gap-2 rounded-pill bg-moss px-7 py-3.5 text-[14px] font-bold uppercase tracking-wider text-white shadow-lg transition-transform hover:scale-105 hover:bg-moss-dark"
            >
              {currentHero.ctaText}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Bottom Slide Switcher */}
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-6">
            {HERO_SLIDES.map((slide, idx) => {
              const active = heroSlide === idx;
              return (
                <button
                  key={slide.tabLabel}
                  type="button"
                  onClick={() => setHeroSlide(idx)}
                  className={`border-b-2 pb-1.5 text-[13px] font-bold tracking-wide transition-colors ${
                    active
                      ? "border-white text-white"
                      : "border-white/35 text-white/65 hover:text-white"
                  }`}
                >
                  {slide.tabLabel}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Value Proposition & Trust Bar (90% Width) */}
      <section className="mx-auto mt-6 w-[90%]">
        <div className="grid grid-cols-2 gap-3 rounded-card border border-ink/10 bg-white px-5 py-4 shadow-sm lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-moss-dark">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-caption font-bold text-ink">
                100% Single-Donor
              </p>
              <p className="text-[11px] text-ink/60">
                Unprocessed raw cuticles
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-moss-dark">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-caption font-bold text-ink">
                HD Invisible Lace
              </p>
              <p className="text-[11px] text-ink/60">
                Pre-plucked natural hairline
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-moss-dark">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <p className="text-caption font-bold text-ink">
                Bleach &amp; Heat Safe
              </p>
              <p className="text-[11px] text-ink/60">
                Lifts cleanly to #613 blonde
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-moss-dark">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-caption font-bold text-ink">
                Free Shipping $250+
              </p>
              <p className="text-[11px] text-ink/60">
                Tracked express dispatch
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Layout (90% Width) */}
      <main ref={catalogTopRef} className="mx-auto w-[90%] py-8">
        {/* One-Tap Visual Category Strip */}
        {categories.length > 0 && (
          <div className="mb-6 flex items-center gap-2.5 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => dispatch(setFilters({ category: "" }))}
              className={`shrink-0 rounded-pill px-4 py-2 text-caption font-bold transition-colors ${
                filters.category === ""
                  ? "bg-moss text-white shadow-sm"
                  : "border border-ink/15 bg-white text-ink hover:bg-mint"
              }`}
            >
              All Collections
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => dispatch(setFilters({ category: cat.slug }))}
                className={`shrink-0 rounded-pill px-4 py-2 text-caption font-bold transition-colors ${
                  filters.category === cat.slug
                    ? "bg-moss text-white shadow-sm"
                    : "border border-ink/15 bg-white text-ink hover:bg-mint"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Desktop Sticky Sidebar */}
          <div className="hidden md:col-span-4 md:block lg:col-span-3">
            <div className="sticky top-28">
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

            {status === "loading" && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductSkeleton key={idx} />
                ))}
              </div>
            )}

            {status === "failed" && error && (
              <ErrorBanner
                message={error}
                onRetry={() =>
                  dispatch(fetchProducts({ page: 1, append: false }))
                }
              />
            )}

            {status === "succeeded" && items.length === 0 && (
              <div className="rounded-card border border-ink/10 bg-white p-12 text-center shadow-sm">
                <h3 className="text-title">
                  No hair products match your filters
                </h3>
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

            {status !== "loading" &&
              status !== "failed" &&
              items.length > 0 && (
                <>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {viewMode === "pagination" && (
                    <Pagination onPageChangeScroll={scrollToCatalogTop} />
                  )}

                  {viewMode === "infinite" && (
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
      <Footer />
    </div>
  );
};

export default CatalogPage;
