import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  MessageSquarePlus,
  Star,
} from "lucide-react";
import axiosClient, { extractApiError } from "../../api/axiosClient";
import { useAppSelector } from "../../store";

export interface ProductReviewItem {
  id: string;
  product: string;
  customer_name: string;
  customer_location: string;
  rating: number;
  title: string;
  comment: string;
  is_verified_buyer: boolean;
  created_at: string;
}

interface ProductReviewsSectionProps {
  productId: string;
  productName: string;
  onStatsChange?: (avgRating: number, totalCount: number) => void;
}

const ProductReviewsSection: React.FC<ProductReviewsSectionProps> = ({
  productId,
  productName,
  onStatsChange,
}) => {
  const visitorCountry = useAppSelector((state) => state.locale.country);

  const [reviews, setReviews] = useState<ProductReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  // Feedback form fields
  const [customerName, setCustomerName] = useState("");
  const [customerLocation, setCustomerLocation] = useState(
    visitorCountry?.name || "",
  );
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(
        `/catalog/reviews/?product=${productId}`,
      );
      const list: ProductReviewItem[] = res.data.results || res.data || [];
      setReviews(list);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      loadReviews();
    }
  }, [productId]);

  const stats = useMemo(() => {
    const count = reviews.length;
    if (count === 0) {
      return { avg: 4.9, count: 0, breakdown: [0, 0, 0, 0, 0] };
    }
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = Number((sum / count).toFixed(1));
    const breakdown = [5, 4, 3, 2, 1].map(
      (star) => reviews.filter((r) => r.rating === star).length,
    );
    return { avg, count, breakdown };
  }, [reviews]);

  useEffect(() => {
    onStatsChange?.(stats.avg, stats.count);
  }, [stats.avg, stats.count, onStatsChange]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) return;
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const res = await axiosClient.post<ProductReviewItem>(
        "/catalog/reviews/",
        {
          product: productId,
          customer_name: customerName.trim(),
          customer_location: customerLocation.trim(),
          rating,
          title: title.trim(),
          comment: comment.trim(),
        },
      );
      setReviews((prev) => [res.data, ...prev]);
      setCustomerName("");
      setTitle("");
      setComment("");
      setRating(5);
      setFormOpen(false);
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 4000);
    } catch (err) {
      setSubmitError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="customer-reviews"
      className="mt-10 rounded-card border border-ink/10 bg-white p-6 shadow-sm lg:p-10"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
        <div>
          <span className="inline-block rounded-pill bg-mint px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-moss-dark">
            Client Feedback
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
            Customer Reviews &amp; Experience
          </h2>
          <p className="mt-1 text-caption text-ink/65">
            Honest feedback from queens wearing {productName}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormOpen((o) => !o)}
          className="inline-flex items-center gap-2 rounded-pill bg-moss px-5 py-2.5 text-caption font-extrabold text-white shadow-xs transition-colors hover:bg-moss-dark"
        >
          <MessageSquarePlus className="h-4 w-4" />
          {formOpen ? "Close Feedback Form" : "Share Your Feedback"}
        </button>
      </div>

      {submitSuccess && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-moss/30 bg-mint/50 px-4 py-3 text-caption font-bold text-moss-dark">
          <CheckCircle2 className="h-4 w-4 text-moss" />
          Thank you! Your review has been published.
        </div>
      )}

      {/* Expandable Write-a-Review Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmitReview}
          className="mt-6 rounded-2xl border border-ink/10 bg-cream/70 p-5 sm:p-6"
        >
          <h3 className="text-base font-extrabold text-ink">
            Rate Your Hair Unit
          </h3>

          {submitError && (
            <div className="mt-3 rounded-xl border border-coral/30 bg-coral/10 p-3 text-caption font-semibold text-coral">
              {submitError}
            </div>
          )}

          {/* Interactive 1–5 Star Selector */}
          <div className="mt-4">
            <label className="block text-caption font-bold text-ink">
              Overall Rating
            </label>
            <div className="mt-1.5 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        active ? "fill-sun text-sun" : "text-ink/25"
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-caption font-extrabold text-moss">
                {rating}.0 / 5.0
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-caption font-bold text-ink">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Amaka O."
                className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-caption text-ink focus:border-moss focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-caption font-bold text-ink">
                City &amp; Country (Optional)
              </label>
              <input
                type="text"
                value={customerLocation}
                onChange={(e) => setCustomerLocation(e.target.value)}
                placeholder="e.g. London, UK or Lagos, Nigeria"
                className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-caption text-ink focus:border-moss focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-caption font-bold text-ink">
              Review Headline (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Zero shedding and melts like butter!"
              className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-caption text-ink focus:border-moss focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <label className="block text-caption font-bold text-ink">
              Your Feedback *
            </label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell other shoppers about the lace melt, fullness, curl pattern, or DHL delivery speed..."
              className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-caption leading-relaxed text-ink focus:border-moss focus:outline-none"
            />
          </div>

          <div className="mt-4 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-pill border border-ink/15 bg-white px-4 py-2 text-caption font-bold text-ink hover:bg-cream"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-pill bg-coral px-6 py-2 text-caption font-extrabold text-white shadow-xs hover:opacity-95 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Post Review
            </button>
          </div>
        </form>
      )}

      {/* Rating Summary + Reviews List */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Rating Score Card */}
        <div className="rounded-2xl border border-ink/10 bg-cream p-5 lg:col-span-4">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-ink">
              {stats.avg.toFixed(1)}
            </span>
            <span className="text-caption font-bold text-ink/60">out of 5</span>
          </div>

          <div className="mt-2 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className="h-4 w-4 fill-sun text-sun" />
            ))}
          </div>

          <p className="mt-1.5 text-caption font-semibold text-ink/65">
            {stats.count > 0
              ? `Based on ${stats.count} customer review${stats.count === 1 ? "" : "s"}`
              : "Be the first to review this unit"}
          </p>

          <div className="mt-5 space-y-2">
            {[5, 4, 3, 2, 1].map((star, idx) => {
              const starCount = stats.breakdown[idx];
              const pct =
                stats.count > 0
                  ? Math.round((starCount / stats.count) * 100)
                  : 0;
              return (
                <div
                  key={star}
                  className="flex items-center gap-2.5 text-[11px] font-bold text-ink/75"
                >
                  <span className="w-6">{star}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <div
                      className="h-full rounded-full bg-moss"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-ink/55">
                    {starCount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Individual Customer Feedback Cards */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-28 animate-pulse rounded-2xl bg-cream"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-cream/40 p-8 text-center">
              <p className="text-body font-extrabold text-ink">
                No written reviews yet
              </p>
              <p className="mt-1 max-w-md text-caption text-ink/65">
                Already ordered this hair unit? Click{" "}
                <strong>Share Your Feedback</strong> above to help other
                shoppers choose their length and lace finish.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-ink/10 bg-cream/35 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-ink">
                        {rev.customer_name}
                      </span>
                      {rev.is_verified_buyer && (
                        <span className="inline-flex items-center gap-1 rounded-pill bg-mint px-2.5 py-0.5 text-[10px] font-extrabold text-moss-dark">
                          <CheckCircle2 className="h-3 w-3 text-moss" />
                          Verified Buyer
                        </span>
                      )}
                    </div>

                    <time className="text-[11px] font-semibold text-ink/50">
                      {new Date(rev.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </time>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= rev.rating
                              ? "fill-sun text-sun"
                              : "text-ink/20"
                          }`}
                        />
                      ))}
                    </div>

                    {rev.customer_location && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink/60">
                        <MapPin className="h-3 w-3 text-moss" />
                        {rev.customer_location}
                      </span>
                    )}
                  </div>

                  {rev.title && (
                    <h4 className="mt-2.5 text-caption font-extrabold text-ink">
                      {rev.title}
                    </h4>
                  )}

                  <p className="mt-1.5 text-caption leading-relaxed text-ink/80">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductReviewsSection;
