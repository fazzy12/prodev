import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Minus,
  Play,
  Plus,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import axiosClient, { extractApiError } from "../api/axiosClient";
import type { OptionChoice, Product } from "../types/product";
import { useAppDispatch } from "../store";
import { addToCart } from "../store/slices/cartSlice";
import { useCurrency } from "../hooks/useCurrency";
import Navbar from "../components/layout/Navbar";
import CartDrawer from "../components/layout/CartDrawer";
import ErrorBanner from "../components/common/ErrorBanner";
import Footer from "../components/layout/Footer";
import ProductReviewsSection from "../components/catalog/ProductReviewsSection";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85";

interface ParsedSocialVideo {
  platform: "YouTube" | "Instagram" | "TikTok" | "Video";
  embedUrl: string | null;
  originalUrl: string;
}

const parseSocialVideo = (rawUrl?: string): ParsedSocialVideo | null => {
  if (!rawUrl || !rawUrl.trim()) return null;
  const clean = rawUrl.trim();

  try {
    const url = new URL(clean);
    const host = url.hostname.replace("www.", "").toLowerCase();

    // YouTube (standard, shorts, youtu.be)
    if (host.includes("youtube.com") || host === "youtu.be") {
      let videoId = "";
      if (host === "youtu.be") {
        videoId = url.pathname.replace("/", "").split("/")[0];
      } else if (url.pathname.startsWith("/shorts/")) {
        videoId = url.pathname.replace("/shorts/", "").split("/")[0];
      } else if (url.pathname.startsWith("/embed/")) {
        videoId = url.pathname.replace("/embed/", "").split("/")[0];
      } else {
        videoId = url.searchParams.get("v") || "";
      }
      return {
        platform: "YouTube",
        embedUrl: videoId
          ? `https://www.youtube.com/embed/${videoId}?rel=0`
          : null,
        originalUrl: clean,
      };
    }

    // Instagram (post, reel, tv)
    if (host.includes("instagram.com")) {
      const parts = url.pathname.split("/").filter(Boolean);
      const typeIdx = parts.findIndex((p) =>
        ["p", "reel", "reels", "tv"].includes(p),
      );
      if (typeIdx !== -1 && parts[typeIdx + 1]) {
        const kind = parts[typeIdx] === "reels" ? "reel" : parts[typeIdx];
        const code = parts[typeIdx + 1];
        return {
          platform: "Instagram",
          embedUrl: `https://www.instagram.com/${kind}/${code}/embed`,
          originalUrl: clean,
        };
      }
      return { platform: "Instagram", embedUrl: null, originalUrl: clean };
    }

    // TikTok (full video URL with /video/<id>)
    if (host.includes("tiktok.com")) {
      const match = url.pathname.match(/\/video\/(\d+)/);
      return {
        platform: "TikTok",
        embedUrl: match?.[1]
          ? `https://www.tiktok.com/embed/v2/${match[1]}`
          : null,
        originalUrl: clean,
      };
    }

    return { platform: "Video", embedUrl: null, originalUrl: clean };
  } catch {
    return null;
  }
};

const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();
  const { formatMoney } = useCurrency();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewSummary, setReviewSummary] = useState({ avg: 4.9, count: 0 });

  // Dynamic map of groupName -> selected OptionChoice
  const [selectedChoices, setSelectedChoices] = useState<
    Record<string, OptionChoice>
  >({});

  const loadProduct = async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get<Product>(`/products/${slug}/`);
      const data = res.data;
      setProduct(data);
      setActiveMediaIndex(0);
      setQuantity(1);

      // Default each dynamic option group to its first choice
      const initialSelections: Record<string, OptionChoice> = {};
      const groups = data.customization_options?.option_groups || [];
      groups.forEach((group) => {
        if (group.choices && group.choices.length > 0) {
          initialSelections[group.name] = group.choices[0];
        }
      });
      setSelectedChoices(initialSelections);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  const optionGroups = product?.customization_options?.option_groups || [];
  const processingNote = product?.customization_options?.processing_note || "";

  // Build ordered media gallery: primary image + extra gallery images + optional social video
  const galleryImages = useMemo(() => {
    if (!product) return [FALLBACK_IMAGE];
    const extras = product.customization_options?.gallery_images || [];
    const combined = [product.image_url, ...extras].filter((u): u is string =>
      Boolean(u && u.trim()),
    );
    const unique = Array.from(new Set(combined));
    return unique.length > 0 ? unique : [FALLBACK_IMAGE];
  }, [product]);

  const socialVideo = useMemo(
    () => parseSocialVideo(product?.customization_options?.video_url),
    [product],
  );

  const isVideoSelected =
    Boolean(socialVideo) && activeMediaIndex === galleryImages.length;

  const calculatedUnitPrice = useMemo(() => {
    if (!product) return 0;
    let basePrice = Number(product.price);
    let addOnTotal = 0;

    optionGroups.forEach((group) => {
      const chosen = selectedChoices[group.name];
      if (!chosen) return;
      if (group.replaces_base_price) {
        basePrice = Number(chosen.price);
      } else {
        addOnTotal += Number(chosen.price);
      }
    });

    return basePrice + addOnTotal;
  }, [product, optionGroups, selectedChoices]);

  // 300g per bundle; 1000g (1kg) when packaged as a constructed wig unit
  const effectiveWeightGrams = useMemo(() => {
    if (!product) return 300;
    const baseWeight = product.weight_grams ?? 300;
    if (baseWeight >= 1000) return baseWeight;
    const hasPaidAddOn = optionGroups.some(
      (g) =>
        !g.replaces_base_price && (selectedChoices[g.name]?.price ?? 0) > 0,
    );
    return hasPaidAddOn ? 1000 : baseWeight;
  }, [product, optionGroups, selectedChoices]);

  const handleAddToBag = () => {
    if (!product || !product.is_in_stock) return;
    const summaryParts = optionGroups
      .map((group) => {
        const chosen = selectedChoices[group.name];
        if (!chosen) return null;
        if (!group.replaces_base_price && Number(chosen.price) === 0)
          return null;
        return `${group.name}: ${chosen.label}`;
      })
      .filter(Boolean) as string[];

    dispatch(
      addToCart({
        product,
        quantity,
        unitPrice: calculatedUnitPrice,
        weightGrams: effectiveWeightGrams,
        selectedOptionsLabel: summaryParts.join(" · "),
      }),
    );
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
          <>
            <div className="grid grid-cols-1 gap-10 rounded-card border border-ink/10 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-10">
              {/* Left: Multi-Image Gallery & Optional Social Video */}
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-xl bg-cream">
                  {isVideoSelected && socialVideo ? (
                    <div className="aspect-[4/5] w-full bg-ink">
                      {socialVideo.embedUrl ? (
                        <iframe
                          src={socialVideo.embedUrl}
                          title={`${product.name} ${socialVideo.platform} video`}
                          className="h-full w-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center p-6 text-center text-white">
                          <Play className="h-12 w-12 text-sun" />
                          <p className="mt-3 text-base font-extrabold">
                            Watch on {socialVideo.platform}
                          </p>
                          <p className="mt-1 max-w-xs text-caption text-white/75">
                            This {socialVideo.platform} link opens directly in
                            the app for full-screen playback.
                          </p>
                          <a
                            href={socialVideo.originalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex items-center gap-2 rounded-pill bg-moss px-5 py-2.5 text-caption font-bold text-white hover:bg-moss-dark"
                          >
                            Open {socialVideo.platform} Video
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    <img
                      src={galleryImages[activeMediaIndex] || FALLBACK_IMAGE}
                      alt={product.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          FALLBACK_IMAGE;
                      }}
                      className="aspect-[4/5] w-full object-cover"
                    />
                  )}

                  {!product.is_in_stock && (
                    <span className="absolute right-4 top-4 rounded-pill bg-coral px-3.5 py-1 text-caption font-bold text-white shadow-sm">
                      Sold Out
                    </span>
                  )}
                </div>

                {/* Thumbnail Strip (shown when multiple photos or a video exist) */}
                {(galleryImages.length > 1 || socialVideo) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    {galleryImages.map((imgUrl, idx) => {
                      const isSelected = activeMediaIndex === idx;
                      return (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveMediaIndex(idx)}
                          aria-label={`View photo ${idx + 1}`}
                          className={`relative h-16 w-16 overflow-hidden rounded-xl border-2 bg-cream transition-all ${
                            isSelected
                              ? "border-moss ring-2 ring-moss/25"
                              : "border-ink/15 opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${product.name} view ${idx + 1}`}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                FALLBACK_IMAGE;
                            }}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}

                    {socialVideo && (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMediaIndex(galleryImages.length)
                        }
                        aria-label={`Watch ${socialVideo.platform} video`}
                        className={`flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1.5 text-center transition-all ${
                          isVideoSelected
                            ? "border-coral bg-coral/10 text-coral ring-2 ring-coral/25"
                            : "border-ink/15 bg-cream text-ink hover:border-coral hover:text-coral"
                        }`}
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span className="text-[10px] font-extrabold leading-tight">
                          {socialVideo.platform}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Specifications, Dynamic Customizer, Quantity & Add to Bag */}
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  {/* Category + Rating Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-block rounded-pill bg-mint px-3.5 py-1 text-caption font-bold text-moss-dark">
                      {product.category_name}
                    </span>

                    <a
                      href="#customer-reviews"
                      className="flex items-center gap-1 text-caption font-semibold text-ink/70 hover:text-moss"
                    >
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} className="h-4 w-4 fill-sun text-sun" />
                        ))}
                      </div>
                      <span className="ml-1 font-bold text-ink">
                        {reviewSummary.avg.toFixed(1)}
                      </span>
                      <span>
                        (
                        {reviewSummary.count > 0
                          ? `${reviewSummary.count} Reviews`
                          : "Leave a Review"}
                        )
                      </span>
                    </a>
                  </div>

                  {/* Title */}
                  <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                    {product.name}
                  </h1>

                  {/* Dynamic Price */}
                  <div className="mt-4 flex flex-wrap items-baseline gap-3">
                    <p className="text-3xl font-extrabold text-moss">
                      {formatMoney(calculatedUnitPrice)}
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-pill bg-cream px-3 py-1 text-[11px] font-bold text-ink/75">
                      <Scale className="h-3.5 w-3.5 text-moss" />
                      {effectiveWeightGrams >= 1000
                        ? "1.0 kg packaged wig"
                        : `${effectiveWeightGrams}g`}
                    </span>
                  </div>

                  {/* Stock Status Pill */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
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

                    {processingNote && (
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-sun/30 px-3.5 py-1 text-caption font-bold text-ink">
                        <Clock className="h-3.5 w-3.5 text-coral" />
                        {processingNote}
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

                  {/* Dynamic Customer Customizer Groups (Rendered directly from API data) */}
                  {optionGroups.length > 0 && (
                    <div className="mt-6 space-y-5 border-t border-ink/10 pt-6">
                      {optionGroups.map((group) => {
                        const activeChoice = selectedChoices[group.name];
                        return (
                          <div key={group.name}>
                            <div className="flex items-center justify-between">
                              <label className="text-caption font-extrabold uppercase tracking-wider text-ink">
                                {group.name}
                              </label>
                              {activeChoice && (
                                <span className="text-caption font-bold text-moss">
                                  {activeChoice.label} (
                                  {group.replaces_base_price
                                    ? formatMoney(activeChoice.price)
                                    : Number(activeChoice.price) > 0
                                      ? `+${formatMoney(activeChoice.price)}`
                                      : "Included"}
                                  )
                                </span>
                              )}
                            </div>

                            <div className="mt-2.5 flex flex-wrap gap-2">
                              {group.choices.map((choice) => {
                                const isSelected =
                                  activeChoice?.label === choice.label;
                                return (
                                  <button
                                    key={choice.label}
                                    type="button"
                                    onClick={() =>
                                      setSelectedChoices((prev) => ({
                                        ...prev,
                                        [group.name]: choice,
                                      }))
                                    }
                                    className={`rounded-xl border px-3.5 py-2 text-caption font-bold transition-colors ${
                                      isSelected
                                        ? "border-moss bg-moss text-white shadow-xs"
                                        : "border-ink/15 bg-cream/60 text-ink hover:border-moss hover:bg-mint/40"
                                    }`}
                                  >
                                    <span>{choice.label}</span>
                                    <span
                                      className={`ml-1.5 text-[11px] ${
                                        isSelected ? "text-mint" : "text-ink/60"
                                      }`}
                                    >
                                      {group.replaces_base_price
                                        ? formatMoney(choice.price)
                                        : Number(choice.price) > 0
                                          ? `+${formatMoney(choice.price)}`
                                          : formatMoney(0)}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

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
                        ? `Add to Bag · ${formatMoney(calculatedUnitPrice * quantity)}`
                        : "Currently Sold Out"}
                    </button>
                  </div>
                </div>

                {/* Guarantees */}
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
                        Worldwide Express DHL
                      </span>
                      <span className="text-ink/65">
                        UK, US, Canada, Africa, Europe &amp; UAE
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <ProductReviewsSection
              productId={product.id}
              productName={product.name}
              onStatsChange={(avg, count) => setReviewSummary({ avg, count })}
            />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetailPage;
