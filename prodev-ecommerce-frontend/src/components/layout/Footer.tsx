import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, Headphones, Info, Plane, RotateCcw } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store";
import { resetFilters, setFilters } from "../../store/slices/productsSlice";
import { setCartOpen } from "../../store/slices/cartSlice";
import BrandLogo from "../common/BrandLogo";

const Footer: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const categories = useAppSelector((state) => state.categories.items);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleCategoryNavigate = (slug: string) => {
    dispatch(setFilters({ category: slug }));
    if (location.pathname !== "/") {
      navigate("/");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="mt-16 border-t border-ink/10 bg-white text-ink">
      {/* TIER 1: 4-Column Service & Guarantee Strip (90% width) */}
      <div className="border-b border-ink/10">
        <div className="mx-auto grid w-[90%] grid-cols-1 gap-6 py-9 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint/70 text-moss">
              <Plane className="h-5 w-5 stroke-[1.8]" />
            </span>
            <div>
              <h4 className="text-[14px] font-extrabold text-ink">
                Worldwide DHL Shipping
              </h4>
              <p className="text-[12px] text-ink/60">
                Lagos same-day · Global 3–5 days
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint/70 text-moss">
              <RotateCcw className="h-5 w-5 stroke-[1.8]" />
            </span>
            <div>
              <h4 className="text-[14px] font-extrabold text-ink">
                14-Day Lace Exchange
              </h4>
              <p className="text-[12px] text-ink/60">
                Unworn &amp; intact lace guarantee
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint/70 text-moss">
              <Info className="h-5 w-5 stroke-[1.8]" />
            </span>
            <div>
              <h4 className="text-[14px] font-extrabold text-ink">
                Get 15% Off First Crown
              </h4>
              <p className="text-[12px] text-ink/60">
                When you join our VIP drop list
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint/70 text-moss">
              <Headphones className="h-5 w-5 stroke-[1.8]" />
            </span>
            <div>
              <h4 className="text-[14px] font-extrabold text-ink">
                24/7 Hair Concierge
              </h4>
              <p className="text-[12px] text-ink/60">
                Live length &amp; texture matching
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* TIER 2: Full-Bleed Editorial Newsletter Banner (90% width) */}
      <div className="mx-auto w-[90%] pt-8">
        <div className="relative overflow-hidden rounded-card bg-ink px-6 py-12 text-center sm:py-14">
          <img
            src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1600&q=80"
            alt="Luxe Moss VIP Hair Drops"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-moss-dark/70 to-ink/85" />

          <div className="relative z-10 mx-auto max-w-xl">
            <h3 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Get The Latest Raw Hair Drops
            </h3>
            <p className="mt-2 text-[14px] text-mint">
              Subscribe for early access to single-donor restocks &amp; receive{" "}
              <strong className="font-bold text-sun">15% off</strong> your first
              order
            </p>

            {subscribed ? (
              <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-[13px] font-bold text-moss-dark shadow-md">
                <CheckCircle2 className="h-4 w-4 text-moss" />
                You&apos;re in! Use code{" "}
                <span className="underline">CROWN15</span> at checkout.
              </div>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                className="mx-auto mt-6 flex max-w-md flex-col overflow-hidden rounded-lg bg-white shadow-lg sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Your email address"
                  className="flex-1 px-4 py-3 text-[13px] font-medium text-ink placeholder:text-ink/45 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-moss px-6 py-3 text-[13px] font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-moss-dark"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* TIER 3: Brand Info, Nigerian/Global Payment Methods & 3 Columns (90% width) */}
      <div className="mx-auto w-[90%] py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column: Brand Description, Concierge Phone & Payment Badges (5 cols) */}
          <div className="lg:col-span-5">
            <Link
              to="/"
              onClick={() => {
                dispatch(resetFilters());
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-baseline gap-1.5"
            >
              <BrandLogo variant="full" />
            </Link>
            <p className="mt-4 max-w-md text-[13px] leading-relaxed text-ink/65">
              Headquartered in Lagos and trusted by women &amp; celebrity
              stylists worldwide. We source 100% unprocessed single-donor raw
              bundles, undetectable HD lace wigs, and custom closures built to
              last for years.
            </p>

            {/* Support Line + Nigerian & Global Payment Methods */}
            <div className="mt-6 flex flex-wrap items-start gap-8">
              <div>
                <p className="text-[12px] font-semibold text-ink/60">
                  Got a Question? Call or WhatsApp 24/7
                </p>
                <a
                  href="tel:+2348005896677"
                  className="mt-1 block text-lg font-extrabold text-moss hover:text-moss-dark"
                >
                  +234 (0) 812 767 5287
                </a>
              </div>

              <div>
                <p className="text-[12px] font-semibold text-ink/60">
                  Secure Payments (NGN &amp; Global)
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {/* Paystack Badge */}
                  <span className="inline-flex h-7 items-center gap-1 rounded border border-ink/15 bg-white px-2.5 text-[11px] font-extrabold tracking-tight text-[#011B33] shadow-2xs">
                    <span className="inline-block h-2 w-2 rounded-xs bg-[#0BA4DB]" />
                    paystack
                  </span>

                  {/* Verve Badge */}
                  <span className="inline-flex h-7 items-center rounded border border-ink/15 bg-white px-2.5 text-[11px] font-extrabold tracking-tight text-[#EE312A] shadow-2xs">
                    Verve
                  </span>

                  {/* Visa Badge */}
                  <span className="inline-flex h-7 items-center rounded border border-ink/15 bg-white px-2.5 text-[11px] font-extrabold italic tracking-wider text-[#1A1F71] shadow-2xs">
                    VISA
                  </span>

                  {/* Mastercard Badge */}
                  <span className="inline-flex h-7 items-center gap-1 rounded border border-ink/15 bg-white px-2 shadow-2xs">
                    <span className="h-3.5 w-3.5 rounded-full bg-[#EB001B]" />
                    <span className="-ml-2 h-3.5 w-3.5 rounded-full bg-[#F79E1B]/90" />
                  </span>

                  {/* Bank Transfer Badge */}
                  <span className="inline-flex h-7 items-center rounded border border-ink/15 bg-cream px-2.5 text-[10px] font-bold uppercase tracking-wider text-ink/80">
                    Bank Transfer
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 3 Navigation Columns (7 cols) */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {/* Column 1: Collections */}
            <div>
              <h4 className="text-[14px] font-extrabold text-ink">
                Collections
              </h4>
              <ul className="mt-4 space-y-2.5 text-[13px] text-ink/65">
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryNavigate("")}
                    className="transition-colors hover:text-moss"
                  >
                    All Hair Extensions
                  </button>
                </li>
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleCategoryNavigate(cat.slug)}
                        className="text-left transition-colors hover:text-moss"
                      >
                        {cat.name}
                      </button>
                    </li>
                  ))
                ) : (
                  <>
                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          handleCategoryNavigate("lace-front-wigs")
                        }
                        className="transition-colors hover:text-moss"
                      >
                        Lace Front Wigs
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          handleCategoryNavigate("raw-hair-bundles")
                        }
                        className="transition-colors hover:text-moss"
                      >
                        Raw Hair Bundles
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          handleCategoryNavigate("closures-frontals")
                        }
                        className="transition-colors hover:text-moss"
                      >
                        Closures &amp; Frontals
                      </button>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* Column 2: Client Care */}
            <div>
              <h4 className="text-[14px] font-extrabold text-ink">
                Client Care
              </h4>
              <ul className="mt-4 space-y-2.5 text-[13px] text-ink/65">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setFilters({ in_stock: true }));
                      if (location.pathname !== "/") navigate("/");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="transition-colors hover:text-moss"
                  >
                    Ready-to-Ship Units
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setFilters({ ordering: "price" }));
                      if (location.pathname !== "/") navigate("/");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="transition-colors hover:text-moss"
                  >
                    Bundle Deals
                  </button>
                </li>
                <li>
                  <Link
                    to="/legal#terms"
                    className="transition-colors hover:text-moss"
                  >
                    Lagos &amp; Global Delivery
                  </Link>
                </li>
                <li>
                  <Link
                    to="/legal#returns"
                    className="transition-colors hover:text-moss"
                  >
                    14-Day Lace Exchange
                  </Link>
                </li>
                <li>
                  <span className="cursor-default">
                    Wig Care &amp; Wash Guide
                  </span>
                </li>
              </ul>
            </div>

            {/* Column 3: Quick Actions */}
            <div>
              <h4 className="text-[14px] font-extrabold text-ink">
                Nature&apos;s Wig Shop
              </h4>
              <ul className="mt-4 space-y-2.5 text-[13px] text-ink/65">
                <li>
                  <button
                    type="button"
                    onClick={() => dispatch(setCartOpen(true))}
                    className="transition-colors hover:text-moss"
                  >
                    My Shopping Bag
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setFilters({ ordering: "-created_at" }));
                      if (location.pathname !== "/") navigate("/");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="transition-colors hover:text-moss"
                  >
                    New Arrivals
                  </button>
                </li>
                <li>
                  <span className="cursor-default">
                    Stylist &amp; Salon Wholesale
                  </span>
                </li>
                <li>
                  <span className="cursor-default">
                    Victoria Island Showroom
                  </span>
                </li>
                <li>
                  <a
                    href="mailto:concierge@luxemosshair.com"
                    className="transition-colors hover:text-moss"
                  >
                    Contact Concierge
                  </a>
                </li>
                <li>
                  <Link
                    className="transition-colors hover:text-moss"
                    to="/staff/login"
                  >
                    Staff &amp; Owner CMS
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* TIER 4: Bottom Copyright, Legal Policy Links & Brand Social Icons (90% width) */}
      <div className="border-t border-ink/10">
        <div className="mx-auto flex w-[90%] flex-col items-center justify-between gap-4 py-5 text-[12px] text-ink/60 lg:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center lg:justify-start lg:text-left">
            <p>
              Copyright &copy; {new Date().getFullYear()} Luxe Moss Hair —
              Nature&apos;s Wig Shop. All Rights Reserved.
            </p>
            <span className="hidden text-ink/25 sm:inline">|</span>
            <div className="flex flex-wrap items-center justify-center gap-4 font-semibold">
              <Link
                to="/legal#terms"
                className="transition-colors hover:text-moss"
              >
                Terms of Service
              </Link>
              <Link
                to="/legal#returns"
                className="transition-colors hover:text-moss"
              >
                Return &amp; Hygiene Policy
              </Link>
              <Link
                to="/legal#privacy"
                className="transition-colors hover:text-moss"
              >
                Privacy Policy
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Instagram */}
            <a
              href="#instagram"
              onClick={(e) => e.preventDefault()}
              aria-label="Instagram"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-moss text-white transition-transform hover:scale-105 hover:bg-moss-dark"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>

            {/* TikTok */}
            <a
              href="#tiktok"
              onClick={(e) => e.preventDefault()}
              aria-label="TikTok"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white transition-transform hover:scale-105"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
              </svg>
            </a>

            {/* YouTube */}
            <a
              href="#youtube"
              onClick={(e) => e.preventDefault()}
              aria-label="YouTube"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-coral text-white transition-transform hover:scale-105"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                <path d="m10 15 5-3-5-3z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
