import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { setCartOpen } from "../../store/slices/cartSlice";
import {
  Search,
  X,
  User,
  ShoppingBag,
  SlidersHorizontal,
  ChevronDown,
  Share2,
  Check,
} from "lucide-react";
import axiosClient from "../../api/axiosClient";
import { useAppDispatch, useAppSelector } from "../../store";
import { resetFilters, setFilters } from "../../store/slices/productsSlice";
import { logoutStaff } from "../../store/slices/authSlice";
import {
  fetchLiveExchangeRates,
  getAllWorldCountries,
  getSuggestedCurrencyForIso,
  isoToFlag,
  setVisitorCountry,
  setVisitorCurrency,
  type CountryOption,
} from "../../store/slices/localeSlice";
import BrandLogo from "../common/BrandLogo";

interface NavbarProps {
  onOpenMobileFilters?: () => void;
}

interface PromoSlide {
  id?: string;
  text: string;
  cta: string;
  categorySlug: string;
  is_active?: boolean;
  order?: number;
}

interface ApiPromoBanner {
  id: string;
  text: string;
  cta: string;
  category_slug: string;
  is_active: boolean;
  order: number;
}

const FALLBACK_PROMO_SLIDES: PromoSlide[] = [
  {
    text: "Up to 30% Off Raw Vietnamese & Burmese Bundles",
    cta: "Shop Raw Bundles",
    categorySlug: "raw-hair-bundles",
  },
  {
    text: "100% Unprocessed Glueless HD Lace Wigs — Free Express Delivery",
    cta: "Explore Lace Wigs",
    categorySlug: "lace-front-wigs",
  },
  {
    text: "Nature's Wig Shop Promise: Single-Donor, Cuticle-Aligned & Tangle-Free",
    cta: "View All Hair",
    categorySlug: "",
  },
];

const Navbar: React.FC<NavbarProps> = ({ onOpenMobileFilters }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const categories = useAppSelector((state) => state.categories.items);
  const filters = useAppSelector((state) => state.products.filters);
  const user = useAppSelector((state) => state.auth.user);
  const bagCount = useAppSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const {
    country: selectedCountry,
    currency: selectedCurrency,
    rates,
  } = useAppSelector((state) => state.locale);

  const [searchInput, setSearchInput] = useState(filters.search);
  const [promoSlides, setPromoSlides] = useState<PromoSlide[]>(
    FALLBACK_PROMO_SLIDES,
  );
  const [promoIndex, setPromoIndex] = useState(0);

  // All world countries generated dynamically via Intl.DisplayNames
  const allCountries = useMemo(() => getAllWorldCountries(), []);
  const [countrySearch, setCountrySearch] = useState("");
  const [currencySearch, setCurrencySearch] = useState("");
  const [countryMenuOpen, setCountryMenuOpen] = useState(false);
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const utilityRef = useRef<HTMLDivElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    dispatch(fetchLiveExchangeRates());
  }, [dispatch]);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        utilityRef.current &&
        !utilityRef.current.contains(e.target as Node)
      ) {
        setCountryMenuOpen(false);
        setCurrencyMenuOpen(false);
      }
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return allCountries;
    return allCountries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.iso.toLowerCase().includes(q),
    );
  }, [allCountries, countrySearch]);

  const allCurrencyCodes = useMemo(() => {
    const liveCodes = Object.keys(rates);
    const priority = ["NGN", "USD", "GBP", "EUR", "CAD", "GHS", "AED", "ZAR"];
    const rest = liveCodes.filter((code) => !priority.includes(code)).sort();
    return Array.from(new Set([...priority, ...rest]));
  }, [rates]);

  const filteredCurrencies = useMemo(() => {
    const q = currencySearch.trim().toUpperCase();
    if (!q) return allCurrencyCodes;
    return allCurrencyCodes.filter((code) => code.includes(q));
  }, [allCurrencyCodes, currencySearch]);

  // Fetch live promo banners from CMS backend, falling back to static slides
  useEffect(() => {
    let isMounted = true;
    axiosClient
      .get("/catalog/promos/")
      .then((res) => {
        if (!isMounted) return;
        const raw: ApiPromoBanner[] = res.data.results || res.data;
        const active = raw
          .filter((item) => item.is_active !== false)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((item) => ({
            id: item.id,
            text: item.text,
            cta: item.cta,
            categorySlug: item.category_slug || "",
          }));

        if (active.length > 0) {
          setPromoSlides(active);
          setPromoIndex(0);
        }
      })
      .catch(() => {
        // Keep FALLBACK_PROMO_SLIDES on error
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 400ms debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        dispatch(setFilters({ search: searchInput }));
        if (location.pathname !== "/") {
          navigate("/");
        }
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, filters.search, dispatch, location.pathname, navigate]);

  // Rotate promo ticker every 3.5 seconds
  useEffect(() => {
    if (promoSlides.length <= 1) return;
    const interval = setInterval(() => {
      setPromoIndex((prev) => (prev + 1) % promoSlides.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [promoSlides.length]);

  const handleSelectCountry = (country: CountryOption) => {
    dispatch(setVisitorCountry(country));
    const suggested = getSuggestedCurrencyForIso(country.iso);
    dispatch(setVisitorCurrency(suggested));
    setCountryMenuOpen(false);
    setCountrySearch("");
  };

  const handleSelectCurrency = (curr: string) => {
    dispatch(setVisitorCurrency(curr));
    setCurrencyMenuOpen(false);
    setCurrencySearch("");
  };

  const handleCategoryClick = (slug: string) => {
    dispatch(setFilters({ category: slug }));
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  const handleBrandReset = () => {
    dispatch(resetFilters());
  };

  const activePromo =
    promoSlides[promoIndex % promoSlides.length] || FALLBACK_PROMO_SLIDES[0];

  return (
    <header className="sticky top-0 z-30 bg-white">
      {/* TIER 1: Top Utility Bar (90% width) */}
      <div className="hidden border-b border-ink/10 bg-white text-[12px] font-medium text-ink/65 lg:block">
        <div className="mx-auto flex w-[90%] items-center justify-between py-2">
          {/* Left: Region, Currency & Concierge */}
          <div
            ref={utilityRef}
            className="relative flex items-center divide-x divide-ink/15"
          >
            {/* Searchable Global Country Picker */}
            <div className="relative pr-3.5">
              <button
                type="button"
                onClick={() => {
                  setCountryMenuOpen((o) => !o);
                  setCurrencyMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-ink/80 hover:text-moss"
              >
                <span className="text-sm leading-none">
                  {isoToFlag(selectedCountry.iso)}
                </span>
                <span>{selectedCountry.name}</span>
                <ChevronDown className="h-3 w-3 text-ink/50" />
              </button>

              {countryMenuOpen && (
                <div className="absolute left-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-xl border border-ink/15 bg-white shadow-lg">
                  <div className="border-b border-ink/10 p-2">
                    <input
                      type="text"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder="Search any country..."
                      autoFocus
                      className="w-full rounded-lg bg-cream/80 px-2.5 py-1.5 text-[12px] font-medium text-ink placeholder:text-ink/45 focus:outline-none"
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto p-1.5">
                    {filteredCountries.map((c) => {
                      const active = c.iso === selectedCountry.iso;
                      return (
                        <button
                          key={c.iso}
                          type="button"
                          onClick={() => handleSelectCountry(c)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] font-semibold ${
                            active
                              ? "bg-mint/60 font-bold text-moss-dark"
                              : "text-ink hover:bg-cream"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 truncate">
                            <span>{isoToFlag(c.iso)}</span>
                            <span className="truncate">{c.name}</span>
                          </span>
                          {active && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-moss" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Searchable Live Currency Picker */}
            <div className="relative px-3.5">
              <button
                type="button"
                onClick={() => {
                  setCurrencyMenuOpen((o) => !o);
                  setCountryMenuOpen(false);
                }}
                className="inline-flex items-center gap-1 text-ink/80 hover:text-moss"
              >
                <span>{selectedCurrency}</span>
                <ChevronDown className="h-3 w-3 text-ink/50" />
              </button>

              {currencyMenuOpen && (
                <div className="absolute left-3.5 top-full z-40 mt-2 w-44 overflow-hidden rounded-xl border border-ink/15 bg-white shadow-lg">
                  <div className="border-b border-ink/10 p-2">
                    <input
                      type="text"
                      value={currencySearch}
                      onChange={(e) => setCurrencySearch(e.target.value)}
                      placeholder="USD, GBP, NGN..."
                      autoFocus
                      className="w-full rounded-lg bg-cream/80 px-2 py-1 text-[12px] font-medium uppercase text-ink placeholder:normal-case placeholder:text-ink/45 focus:outline-none"
                    />
                  </div>
                  <div className="max-h-56 overflow-y-auto p-1.5">
                    {filteredCurrencies.map((curr) => {
                      const active = curr === selectedCurrency;
                      return (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => handleSelectCurrency(curr)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] font-semibold ${
                            active
                              ? "bg-mint/60 font-bold text-moss-dark"
                              : "text-ink hover:bg-cream"
                          }`}
                        >
                          <span>{curr}</span>
                          {active && (
                            <Check className="h-3.5 w-3.5 text-moss" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <span className="pl-3.5">
              Need Help? Stylist Line:{" "}
              <strong className="font-semibold text-ink">
                +234 (0) 812 767 5287
              </strong>
            </span>
          </div>

          {/* Right: Quick Links & Social Icons */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                dispatch(
                  setFilters({ in_stock: true, ordering: "-created_at" }),
                );
                navigate("/");
              }}
              className="hover:text-moss"
            >
              New Arrivals
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch(setFilters({ ordering: "price" }));
                navigate("/");
              }}
              className="hover:text-moss"
            >
              Best Value Deals
            </button>
            <button
              type="button"
              onClick={() => handleCategoryClick("hair-care-styling")}
              className="hover:text-moss"
            >
              Hair Care Guide
            </button>

            <div className="flex items-center gap-3 border-l border-ink/15 pl-4 text-ink/75">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                className="hover:text-moss"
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
              <a
                href="#youtube"
                onClick={(e) => e.preventDefault()}
                aria-label="YouTube"
                className="hover:text-moss"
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
              <a
                href="#share"
                onClick={(e) => e.preventDefault()}
                aria-label="Social"
                className="hover:text-moss"
              >
                <Share2 className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* TIER 2: Main Navigation Bar (90% width: Logo Left | Menus Middle | Search + Icons Right) */}
      <div className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex w-[90%] flex-wrap items-center justify-between gap-4 py-4 lg:grid lg:grid-cols-12">
          {/* LEFT: Bold Brand Wordmark */}
          <div className="lg:col-span-3">
            <Link
              to="/"
              onClick={handleBrandReset}
              aria-label="Nature's Wig Shop Home"
              className="inline-flex items-center"
            >
              <BrandLogo variant="auto" />
            </Link>
          </div>

          {/* MIDDLE: Centered Uppercase Category Menus with Floating Badges */}
          <nav
            aria-label="Primary hair categories"
            className="hidden items-center justify-center gap-6 lg:col-span-6 lg:flex"
          >
            <button
              type="button"
              onClick={() => handleCategoryClick("")}
              className={`relative whitespace-nowrap text-[12px] font-extrabold uppercase tracking-wider transition-colors ${
                filters.category === ""
                  ? "text-moss"
                  : "text-ink hover:text-moss"
              }`}
            >
              All Hair
            </button>

            {categories.map((cat, index) => {
              const isSelected = filters.category === cat.slug;
              const badge =
                index === 0
                  ? { label: "HOT", bg: "bg-sun text-ink" }
                  : index === 1
                    ? { label: "RAW", bg: "bg-coral text-white" }
                    : null;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.slug)}
                  className={`relative whitespace-nowrap text-[12px] font-extrabold uppercase tracking-wider transition-colors ${
                    isSelected ? "text-moss" : "text-ink hover:text-moss"
                  }`}
                >
                  {badge && (
                    <span
                      className={`absolute -top-4 left-1/2 -translate-x-1/2 rounded-sm px-1.5 py-[1px] text-[9px] font-extrabold leading-tight tracking-widest ${badge.bg}`}
                    >
                      {badge.label}
                    </span>
                  )}
                  {cat.name}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                dispatch(setFilters({ in_stock: true, ordering: "price" }));
                navigate("/");
              }}
              className="whitespace-nowrap text-[12px] font-extrabold uppercase tracking-wider text-moss transition-colors hover:text-moss-dark"
            >
              Shop Sale
            </button>
          </nav>

          {/* RIGHT: Search Input + Account Dropdown + Cart/Bag Icon */}
          <div className="flex flex-1 items-center justify-end gap-3 sm:flex-initial lg:col-span-3">
            <div className="relative w-full sm:w-56 xl:w-64">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search..."
                aria-label="Search hair extensions"
                className="w-full rounded-md border border-ink/20 bg-white py-2 pl-3.5 pr-9 text-[13px] font-medium text-ink placeholder:text-ink/45 focus:border-moss focus:outline-none focus:ring-1 focus:ring-moss"
              />
              {searchInput ? (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/75" />
              )}
            </div>

            {/* Account Dropdown */}
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                aria-label="Account menu"
                className="inline-flex rounded-full p-2 text-ink transition-colors hover:bg-mint hover:text-moss-dark"
              >
                <User className="h-5 w-5 stroke-[1.75]" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border border-ink/15 bg-white py-1.5 shadow-lg">
                  {user && !user.is_staff ? (
                    <>
                      <div className="border-b border-ink/10 px-4 py-2.5">
                        <p className="truncate text-[13px] font-bold text-ink">
                          {user.username}
                        </p>
                        <p className="truncate text-[11px] text-ink/55">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block px-4 py-2 text-[13px] font-semibold text-ink hover:bg-cream hover:text-moss"
                      >
                        My Orders &amp; Account
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(logoutStaff());
                          setAccountMenuOpen(false);
                          navigate("/");
                        }}
                        className="block w-full border-t border-ink/10 px-4 py-2 text-left text-[13px] font-semibold text-coral hover:bg-coral/10"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="border-b border-ink/10 px-4 py-2.5">
                        <p className="text-[12px] font-bold text-ink">
                          Welcome to Nature&apos;s Wig Shop
                        </p>
                        <p className="text-[11px] text-ink/55">
                          Track orders or manage your account
                        </p>
                      </div>
                      <Link
                        to="/login"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block px-4 py-2 text-[13px] font-bold text-moss hover:bg-cream"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block px-4 py-2 text-[13px] font-semibold text-ink hover:bg-cream hover:text-moss"
                      >
                        Create Account
                      </Link>
                      <Link
                        to="/track-order"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block border-t border-ink/10 px-4 py-2 text-[13px] font-semibold text-ink hover:bg-cream hover:text-moss"
                      >
                        Track an Order
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => dispatch(setCartOpen(true))}
              aria-label="Open shopping bag"
              className="relative inline-flex rounded-full p-2 text-ink transition-colors hover:bg-mint hover:text-moss-dark"
            >
              <ShoppingBag className="h-5 w-5 stroke-[1.75]" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-moss px-1 text-[10px] font-bold text-white">
                {bagCount}
              </span>
            </button>

            {onOpenMobileFilters && (
              <button
                type="button"
                onClick={onOpenMobileFilters}
                aria-label="Open filters"
                className="inline-flex items-center gap-1.5 rounded-md border border-ink/20 bg-cream px-3 py-2 text-caption font-bold text-ink hover:bg-mint md:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-moss" />
                Filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* TIER 3: Rotating Promo Ticker Bar */}
      <div className="border-b border-ink/10 bg-cream px-4 py-2.5 text-center">
        <div className="mx-auto flex w-[90%] flex-col items-center justify-center">
          <p className="text-[13px] font-semibold text-ink">
            {activePromo.text}
          </p>
          {activePromo.cta && (
            <button
              type="button"
              onClick={() => handleCategoryClick(activePromo.categorySlug)}
              className="mt-0.5 text-[12px] font-bold text-moss underline decoration-moss/60 underline-offset-4 transition-colors hover:text-moss-dark"
            >
              {activePromo.cta}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
