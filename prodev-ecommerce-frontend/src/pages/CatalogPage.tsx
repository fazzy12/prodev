import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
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
import axiosClient from "../api/axiosClient";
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

interface HeroSlideItem {
  id?: string;
  tabLabel: string;
  eyebrow: string;
  line1: string;
  line2: string;
  accent: string;
  ctaText: string;
  categorySlug: string;
  image: string;
}

interface ApiHeroSlide {
  id: string;
  tab_label: string;
  eyebrow: string;
  line1: string;
  line2: string;
  accent: string;
  cta_text: string;
  category_slug: string;
  image_url: string;
  is_active: boolean;
  order: number;
}

interface LiveClientReview {
  id: string;
  customer_name: string;
  customer_location: string;
  rating: number;
  comment: string;
  product_name: string;
  product_slug?: string;
  is_verified_buyer: boolean;
}

const FALLBACK_HERO_SLIDES: HeroSlideItem[] = [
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

const FALLBACK_CLIENT_REVIEWS: LiveClientReview[] = [
  {
    id: "default-1",
    customer_name: "Chidinma A.",
    customer_location: "London, UK",
    rating: 5,
    comment:
      'Ordered the 22" Raw Vietnamese Body Wave unit from Lagos to London—zero shedding after bleaching the knots, and the HD lace vanished on my forehead without glue.',
    product_name: "13x6 HD Body Wave Unit",
    is_verified_buyer: true,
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
  const [heroSlides, setHeroSlides] =
    useState<HeroSlideItem[]>(FALLBACK_HERO_SLIDES);
  const [heroSlide, setHeroSlide] = useState(0);
  const [clientReviews, setClientReviews] = useState<LiveClientReview[]>(
    FALLBACK_CLIENT_REVIEWS,
  );
  const [reviewIndex, setReviewIndex] = useState(0);

  const catalogTopRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Fetch live hero campaign slides from CMS backend, falling back to static slides
  useEffect(() => {
    let isMounted = true;
    axiosClient
      .get("/catalog/hero-slides/")
      .then((res) => {
        if (!isMounted) return;
        const raw: ApiHeroSlide[] = res.data.results || res.data;
        const active = raw
          .filter((slide) => slide.is_active !== false)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((slide) => ({
            id: slide.id,
            tabLabel: slide.tab_label,
            eyebrow: slide.eyebrow,
            line1: slide.line1,
            line2: slide.line2,
            accent: slide.accent,
            ctaText: slide.cta_text,
            categorySlug: slide.category_slug || "",
            image: slide.image_url,
          }));

        if (active.length > 0) {
          setHeroSlides(active);
          setHeroSlide(0);
        }
      })
      .catch(() => {
        // Keep FALLBACK_HERO_SLIDES on error
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch live customer reviews for Verified Client Love card
  useEffect(() => {
    let isMounted = true;
    axiosClient
      .get("/catalog/reviews/")
      .then((res) => {
        if (!isMounted) return;
        const raw: LiveClientReview[] = res.data.results || res.data || [];
        if (raw.length > 0) {
          setClientReviews(raw);
          setReviewIndex(0);
        }
      })
      .catch(() => {
        // Keep FALLBACK_CLIENT_REVIEWS on error
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Rotate live customer reviews every 6 seconds when multiple exist
  useEffect(() => {
    if (clientReviews.length <= 1) return;
    const timer = setInterval(() => {
      setReviewIndex((prev) => (prev + 1) % clientReviews.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [clientReviews.length]);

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

  const currentHero =
    heroSlides[heroSlide % heroSlides.length] || FALLBACK_HERO_SLIDES[0];

  const activeReview =
    clientReviews[reviewIndex % clientReviews.length] ||
    FALLBACK_CLIENT_REVIEWS[0];
  const reviewInitials =
    activeReview.customer_name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "NW";
  const hasLiveReviews = clientReviews[0]?.id !== "default-1";
  const averageRating = hasLiveReviews
    ? (
        clientReviews.reduce((sum, r) => sum + (r.rating || 5), 0) /
        clientReviews.length
      ).toFixed(1)
    : "4.9";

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
            {heroSlides.map((slide, idx) => {
              const active = heroSlide === idx;
              return (
                <button
                  key={slide.id || `${slide.tabLabel}-${idx}`}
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

      {/* Hair Texture & Length Guide + Social Proof Strip (90% Width) */}
      <section
        aria-label="Hair Texture and Length Guide"
        className="mx-auto mt-10 w-[90%]"
      >
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-moss">
              First-Time Buyer&apos;s Crown Guide
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Find Your Perfect Lace, Length &amp; Texture
            </h2>
          </div>
          <p className="text-caption text-ink/65">
            Not sure where to start? Tap any guide below to filter matching
            units.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Card 1: Choosing Your Lace (13x4 vs 13x6 HD) */}
          <div className="flex flex-col justify-between rounded-card border border-ink/10 bg-white p-6 shadow-sm transition-all hover:border-moss/40 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-pill bg-mint px-3 py-1 text-[11px] font-bold text-moss-dark">
                  Lace Guide
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink/45">
                  01 / Melt &amp; Parting
                </span>
              </div>

              <h3 className="text-title mt-4">
                Choosing Your Lace: 13x4 vs. 13x6 HD
              </h3>
              <p className="mt-2 text-caption leading-relaxed text-ink/70">
                Both offer ear-to-ear natural hairlines on ultra-thin Swiss HD
                lace that melts invisibly into all skin tones.
              </p>

              <ul className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-caption text-ink/80">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-moss" />
                  <span>
                    <strong className="font-bold text-ink">
                      13x4 Frontal:
                    </strong>{" "}
                    4&quot; deep parting — ideal for sleek middle/side parts and
                    everyday glueless wear.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                  <span>
                    <strong className="font-bold text-ink">
                      13x6 Deep HD:
                    </strong>{" "}
                    6&quot; deep parting — best for half-up styles, deep side
                    flips, and maximum versatility.
                  </span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleHeroCta("lace-front-wigs")}
              className="mt-6 inline-flex items-center gap-2 text-caption font-extrabold text-moss transition-colors hover:text-moss-dark"
            >
              Shop HD Lace Front Wigs
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Card 2: Bundle Density & Length Chart */}
          <div className="flex flex-col justify-between rounded-card border border-ink/10 bg-white p-6 shadow-sm transition-all hover:border-moss/40 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-pill bg-sun/35 px-3 py-1 text-[11px] font-bold text-ink">
                  Density &amp; Length Chart
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink/45">
                  02 / Fullness
                </span>
              </div>

              <h3 className="text-title mt-4">How Many Bundles Do You Need?</h3>
              <p className="mt-2 text-caption leading-relaxed text-ink/70">
                Our single-donor raw bundles weigh a full 100g each with thick
                ends from weft to tip.
              </p>

              <div className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-caption">
                <div className="flex items-center justify-between rounded-lg bg-cream px-3 py-2">
                  <span className="font-bold text-ink">
                    12&quot; – 16&quot; (Bob / Shoulder)
                  </span>
                  <span className="font-extrabold text-moss">
                    2 Bundles + Closure
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-cream px-3 py-2">
                  <span className="font-bold text-ink">
                    18&quot; – 22&quot; (Mid-Back)
                  </span>
                  <span className="font-extrabold text-moss">
                    3 Bundles + Frontal
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-cream px-3 py-2">
                  <span className="font-bold text-ink">
                    24&quot; – 30&quot; (Waist Length)
                  </span>
                  <span className="font-extrabold text-moss">
                    4 Bundles + Frontal
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleHeroCta("raw-hair-bundles")}
              className="mt-6 inline-flex items-center gap-2 text-caption font-extrabold text-moss transition-colors hover:text-moss-dark"
            >
              Browse Raw Hair Bundles
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Card 3: Verified Customer Social Proof (Live Reviews + Fallback) */}
          <div className="flex flex-col justify-between rounded-card border border-moss/25 bg-moss-dark p-6 text-white shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-pill bg-white/15 px-3 py-1 text-[11px] font-bold text-mint">
                  Verified Client Love
                </span>
                <span className="text-[11px] font-extrabold text-sun">
                  {averageRating} / 5.0 ★ (
                  {hasLiveReviews
                    ? `${clientReviews.length} Review${clientReviews.length === 1 ? "" : "s"}`
                    : "1,240+ Crowns"}
                  )
                </span>
              </div>

              <blockquote className="mt-4 text-[15px] font-semibold italic leading-relaxed text-white">
                &ldquo;{activeReview.comment}&rdquo;
              </blockquote>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/15 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-caption font-extrabold text-moss-dark">
                    {reviewInitials}
                  </div>
                  <div>
                    <p className="text-caption font-bold text-white">
                      {activeReview.customer_name}
                      {activeReview.customer_location
                        ? ` · ${activeReview.customer_location}`
                        : ""}
                    </p>
                    <p className="text-[11px] text-mint/85">
                      {activeReview.is_verified_buyer
                        ? "Verified Buyer"
                        : "Verified Client"}{" "}
                      ·{" "}
                      {activeReview.product_slug ? (
                        <Link
                          to={`/products/${activeReview.product_slug}`}
                          className="underline decoration-mint/60 underline-offset-2 hover:text-white"
                        >
                          {activeReview.product_name}
                        </Link>
                      ) : (
                        activeReview.product_name
                      )}
                    </p>
                  </div>
                </div>

                {clientReviews.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {clientReviews.slice(0, 6).map((rev, idx) => (
                      <button
                        key={rev.id}
                        type="button"
                        onClick={() => setReviewIndex(idx)}
                        aria-label={`View review ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === reviewIndex
                            ? "w-4 bg-sun"
                            : "w-1.5 bg-white/30"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                dispatch(
                  setFilters({ in_stock: true, ordering: "-created_at" }),
                );
                scrollToCatalogTop();
              }}
              className="mt-6 inline-flex items-center gap-2 text-caption font-extrabold text-sun transition-colors hover:text-white"
            >
              Shop Bestselling Ready-to-Ship Units
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default CatalogPage;
