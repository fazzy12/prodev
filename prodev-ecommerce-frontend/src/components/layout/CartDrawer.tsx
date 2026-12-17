import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Scale,
  Globe,
  CreditCard,
  Copy,
  Check,
  Loader2,
  ChevronDown,
  Search,
} from "lucide-react";
import axiosClient, { extractApiError } from "../../api/axiosClient";
import { useAppDispatch, useAppSelector } from "../../store";
import {
  clearCart,
  removeFromCart,
  setCartOpen,
  updateQuantity,
} from "../../store/slices/cartSlice";
import { useCurrency } from "../../hooks/useCurrency";

declare global {
  interface Window {
    PaystackPop?: new () => {
      resumeTransaction: (
        accessCode: string,
        callbacks?: {
          onSuccess?: (transaction: { reference: string }) => void;
          onCancel?: () => void;
        },
      ) => void;
    };
  }
}

interface ZoneCountry {
  name: string;
  iso: string;
}

interface ShippingZoneOption {
  id: string;
  name: string;
  countries: ZoneCountry[];
  rate_up_to_2kg: string | number;
  rate_above_2kg: string | number;
}

interface PaymentChannelOption {
  id: string;
  name: string;
  account_number_or_handle: string;
  instructions: string;
}

// Dynamic ISO-3166-1 alpha-2 -> Unicode Flag Emoji (zero hardcoded flags)
const isoToFlag = (iso?: string): string => {
  if (!iso || iso.length !== 2) return "🌍";
  const code = iso.toUpperCase();
  const first = code.codePointAt(0);
  const second = code.codePointAt(1);
  if (!first || !second) return "🌍";
  return String.fromCodePoint(127397 + first, 127397 + second);
};

const CartDrawer: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, isOpen } = useAppSelector((state) => state.cart);
  const visitorCountry = useAppSelector((state) => state.locale.country);
  const { formatMoney, isNgn } = useCurrency();

  const [step, setStep] = useState<"bag" | "checkout" | "confirmed">("bag");
  const [zones, setZones] = useState<ShippingZoneOption[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const [selectedCountry, setSelectedCountry] = useState<ZoneCountry | null>(
    null,
  );
  const [destinationPickerOpen, setDestinationPickerOpen] = useState(false);
  const [destinationSearch, setDestinationSearch] = useState("");

  const [paymentMode, setPaymentMode] = useState<"paystack" | "manual">(
    "paystack",
  );
  const [channels, setChannels] = useState<PaymentChannelOption[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState<string>("");

  // Checkout Form
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingCountry, setShippingCountry] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [copiedText, setCopiedText] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState("");

  // Fetch owner-configured shipping zones and payment channels from backend
  useEffect(() => {
    if (!isOpen) return;
    Promise.all([
      axiosClient.get("/shipping-zones/"),
      axiosClient.get("/payment-channels/"),
    ])
      .then(([zoneRes, chanRes]) => {
        const fetchedZones: ShippingZoneOption[] =
          zoneRes.data.results || zoneRes.data || [];
        const fetchedChannels: PaymentChannelOption[] =
          chanRes.data.results || chanRes.data || [];

        setZones(fetchedZones);
        if (fetchedZones.length > 0 && !selectedZoneId) {
          const matchedZone = fetchedZones.find((z) =>
            z.countries?.some(
              (c) => c.iso?.toUpperCase() === visitorCountry.iso?.toUpperCase(),
            ),
          );
          const initialZone = matchedZone || fetchedZones[0];
          setSelectedZoneId(initialZone.id);
          const matchedCountry =
            initialZone.countries?.find(
              (c) => c.iso?.toUpperCase() === visitorCountry.iso?.toUpperCase(),
            ) ||
            initialZone.countries?.[0] ||
            null;
          setSelectedCountry(matchedCountry);
          if (matchedCountry && !shippingCountry) {
            setShippingCountry(matchedCountry.name);
          }
        }

        setChannels(fetchedChannels);
        if (fetchedChannels.length > 0 && !selectedChannelId) {
          setSelectedChannelId(fetchedChannels[0].id);
        }
      })
      .catch(() => {
        // Handled cleanly if offline
      });
  }, [isOpen]);

  // Keep destination synced if visitor updates their country in the Navbar
  useEffect(() => {
    if (zones.length === 0 || !visitorCountry?.iso) return;
    const matchedZone = zones.find((z) =>
      z.countries?.some(
        (c) => c.iso?.toUpperCase() === visitorCountry.iso.toUpperCase(),
      ),
    );
    if (matchedZone) {
      setSelectedZoneId(matchedZone.id);
      const matchedCountry =
        matchedZone.countries?.find(
          (c) => c.iso?.toUpperCase() === visitorCountry.iso.toUpperCase(),
        ) || null;
      if (matchedCountry) {
        setSelectedCountry(matchedCountry);
        setShippingCountry(matchedCountry.name);
      }
    }
  }, [visitorCountry, zones]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  );

  const totalWeightGrams = useMemo(
    () =>
      items.reduce((sum, item) => sum + item.weightGrams * item.quantity, 0),
    [items],
  );

  const totalWeightKg = Math.max(0.5, totalWeightGrams / 1000);

  const activeZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) || zones[0],
    [zones, selectedZoneId],
  );

  const shippingFee = useMemo(() => {
    if (items.length === 0 || !activeZone) return 0;
    const upTo2 = Number(activeZone.rate_up_to_2kg);
    const above2 = Number(activeZone.rate_above_2kg);
    if (totalWeightKg <= 2.0) return upTo2;
    if (totalWeightKg <= 2.5) return above2;
    const extraBlocks = Math.ceil((totalWeightKg - 2.5) / 0.5);
    const stepFee = Math.max(0, above2 - upTo2);
    return above2 + extraBlocks * stepFee;
  }, [items.length, activeZone, totalWeightKg]);

  const filteredZones = useMemo(() => {
    const q = destinationSearch.trim().toLowerCase();
    if (!q) return zones;
    return zones
      .map((zone) => {
        const zoneMatches = zone.name.toLowerCase().includes(q);
        const matchingCountries = (zone.countries || []).filter((c) =>
          c.name.toLowerCase().includes(q),
        );
        if (zoneMatches) return zone;
        if (matchingCountries.length > 0) {
          return { ...zone, countries: matchingCountries };
        }
        return null;
      })
      .filter(Boolean) as ShippingZoneOption[];
  }, [zones, destinationSearch]);

  const grandTotal = subtotal + shippingFee;
  const activeChannel =
    channels.find((c) => c.id === selectedChannelId) || channels[0];

  const handleSelectDestination = (
    zone: ShippingZoneOption,
    country?: ZoneCountry,
  ) => {
    setSelectedZoneId(zone.id);
    const chosen = country || zone.countries?.[0] || null;
    setSelectedCountry(chosen);
    if (chosen) {
      setShippingCountry(chosen.name);
    }
    setDestinationPickerOpen(false);
    setDestinationSearch("");
  };

  const handleCopyAccount = (val: string) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setCheckoutError(null);

    const cartItemsPayload = items.map((item) => ({
      product_id: item.product.id,
      quantity: item.quantity,
      unit_price_ngn: item.unitPrice,
      weight_grams: item.weightGrams,
      selected_options: item.selectedOptionsLabel || "",
    }));

    try {
      if (paymentMode === "paystack") {
        const initRes = await axiosClient.post<{
          order_number: string;
          reference: string;
          access_code: string;
          authorization_url: string;
        }>("/orders/paystack/initialize/", {
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim(),
          customer_phone: customerPhone.trim(),
          shipping_zone: selectedZoneId,
          shipping_country: shippingCountry.trim(),
          shipping_address: shippingAddress.trim(),
          cart_items: cartItemsPayload,
        });

        const { access_code, reference, authorization_url } = initRes.data;

        if (window.PaystackPop) {
          const popup = new window.PaystackPop();
          popup.resumeTransaction(access_code, {
            onSuccess: async (tx) => {
              try {
                const verifyRes = await axiosClient.post<{
                  order_number: string;
                }>("/orders/paystack/verify/", {
                  reference: tx.reference || reference,
                });
                setConfirmedOrderNumber(verifyRes.data.order_number);
                dispatch(clearCart());
                setStep("confirmed");
              } catch (verifyErr) {
                setCheckoutError(extractApiError(verifyErr));
              } finally {
                setSubmitting(false);
              }
            },
            onCancel: () => {
              setSubmitting(false);
              setCheckoutError(
                "Paystack checkout was closed before completion. You can retry or switch to Direct Transfer.",
              );
            },
          });
        } else {
          window.location.href = authorization_url;
        }
        return;
      }

      const payload = {
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim(),
        shipping_zone: selectedZoneId,
        shipping_country: shippingCountry.trim(),
        shipping_address: shippingAddress.trim(),
        payment_channel: selectedChannelId,
        payment_reference: paymentReference.trim(),
        cart_items: cartItemsPayload,
      };

      const res = await axiosClient.post<{ order_number: string }>(
        "/orders/",
        payload,
      );
      setConfirmedOrderNumber(res.data.order_number);
      dispatch(clearCart());
      setStep("confirmed");
    } catch (err) {
      setCheckoutError(extractApiError(err));
    } finally {
      if (paymentMode !== "paystack") {
        setSubmitting(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
        onClick={() => dispatch(setCartOpen(false))}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <div className="flex items-center gap-2">
            {step === "checkout" && (
              <button
                type="button"
                onClick={() => setStep("bag")}
                className="rounded-lg p-1.5 text-ink hover:bg-cream"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <ShoppingBag className="h-5 w-5 text-moss" />
            <h2 className="text-base font-extrabold text-ink">
              {step === "bag" &&
                `Your Hair Bag (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {step === "checkout" && "Shipping & Payment Details"}
              {step === "confirmed" && "Order Confirmed"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              dispatch(setCartOpen(false));
              if (step === "confirmed") setStep("bag");
            }}
            aria-label="Close bag"
            className="rounded-xl bg-cream p-2 text-ink hover:bg-mint"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* STEP 1: BAG ITEMS + WRAPPED SEARCHABLE COUNTRY & ZONE PICKER */}
        {step === "bag" && (
          <>
            <div className="flex-1 overflow-x-hidden overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-10 w-10 text-ink/25" />
                  <p className="mt-3 text-body font-bold text-ink">
                    Your Nature&apos;s Wig Shop bag is empty
                  </p>
                  <p className="mt-1 text-caption text-ink/60">
                    Explore raw 300g bundles, custom HD lace wigs, and
                    ponytails.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.cartKey}
                      className="flex gap-3.5 rounded-2xl border border-ink/10 bg-cream/50 p-3"
                    >
                      <img
                        src={
                          item.product.image_url ||
                          "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=80"
                        }
                        alt={item.product.name}
                        className="h-20 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-caption font-extrabold text-ink">
                              {item.product.name}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(removeFromCart(item.cartKey))
                              }
                              className="shrink-0 text-ink/40 hover:text-coral"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {item.selectedOptionsLabel && (
                            <p className="mt-1 break-words rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-moss-dark">
                              {item.selectedOptionsLabel}
                            </p>
                          )}

                          <p className="mt-1 text-[11px] text-ink/55">
                            Weight: {item.weightGrams * item.quantity}g ·{" "}
                            {formatMoney(item.unitPrice)} each
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-ink/15 bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  updateQuantity({
                                    productId: item.product.id,
                                    cartKey: item.cartKey,
                                    quantity: item.quantity - 1,
                                  }),
                                )
                              }
                              className="px-2 py-1 text-ink hover:text-moss"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-[12px] font-bold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  updateQuantity({
                                    productId: item.product.id,
                                    cartKey: item.cartKey,
                                    quantity: item.quantity + 1,
                                  }),
                                )
                              }
                              className="px-2 py-1 text-ink hover:text-moss"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-caption font-extrabold text-moss">
                            {formatMoney(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Custom Wrapped Country & Zone Picker (Fits 100% Inside Drawer) */}
                  {zones.length > 0 && (
                    <div className="rounded-2xl border border-ink/10 bg-cream p-3.5">
                      <div className="flex items-center justify-between text-caption font-extrabold text-ink">
                        <span className="inline-flex items-center gap-1.5">
                          <Globe className="h-4 w-4 text-moss" />
                          Delivery Destination
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-moss">
                          <Scale className="h-3.5 w-3.5" />
                          {(totalWeightGrams / 1000).toFixed(2)} kg total
                        </span>
                      </div>

                      {/* Selected Country / Zone Trigger Button */}
                      <button
                        type="button"
                        onClick={() => setDestinationPickerOpen((o) => !o)}
                        className="mt-2 flex w-full items-center justify-between gap-2 rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-left transition-colors hover:border-moss"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="shrink-0 text-xl leading-none">
                            {isoToFlag(selectedCountry?.iso)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-extrabold text-ink">
                              {selectedCountry?.name || activeZone?.name}
                            </p>
                            {activeZone && (
                              <p className="truncate text-[11px] font-semibold text-moss">
                                {activeZone.name} · {formatMoney(shippingFee)}
                              </p>
                            )}
                          </div>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-ink/50 transition-transform ${
                            destinationPickerOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {/* Expandable Searchable Country List with Flags */}
                      {destinationPickerOpen && (
                        <div className="mt-2 overflow-hidden rounded-xl border border-ink/15 bg-white shadow-md">
                          <div className="relative border-b border-ink/10 p-2">
                            <Search className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/45" />
                            <input
                              type="text"
                              value={destinationSearch}
                              onChange={(e) =>
                                setDestinationSearch(e.target.value)
                              }
                              placeholder="Search country (e.g. UK, USA, Ghana, UAE)..."
                              className="w-full rounded-lg bg-cream/70 py-1.5 pl-7 pr-2.5 text-[12px] font-medium text-ink placeholder:text-ink/45 focus:outline-none"
                            />
                          </div>

                          <div className="max-h-60 divide-y divide-ink/10 overflow-y-auto">
                            {filteredZones.length === 0 ? (
                              <p className="p-4 text-center text-[12px] text-ink/55">
                                No matching country found.
                              </p>
                            ) : (
                              filteredZones.map((zone) => {
                                const zoneFee =
                                  totalWeightKg <= 2.0
                                    ? Number(zone.rate_up_to_2kg)
                                    : Number(zone.rate_above_2kg);
                                return (
                                  <div key={zone.id} className="p-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-moss-dark">
                                        {zone.name}
                                      </span>
                                      <span className="shrink-0 rounded-pill bg-mint px-2 py-0.5 text-[10px] font-extrabold text-moss-dark">
                                        {formatMoney(zoneFee)}
                                      </span>
                                    </div>

                                    {zone.countries &&
                                    zone.countries.length > 0 ? (
                                      <div className="mt-2 flex flex-wrap gap-1.5">
                                        {zone.countries.map((country) => {
                                          const isChosen =
                                            selectedZoneId === zone.id &&
                                            selectedCountry?.name ===
                                              country.name;
                                          return (
                                            <button
                                              key={`${zone.id}-${country.name}`}
                                              type="button"
                                              onClick={() =>
                                                handleSelectDestination(
                                                  zone,
                                                  country,
                                                )
                                              }
                                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors ${
                                                isChosen
                                                  ? "border-moss bg-moss text-white"
                                                  : "border-ink/10 bg-cream/70 text-ink hover:border-moss hover:bg-mint/40"
                                              }`}
                                            >
                                              <span className="text-sm leading-none">
                                                {isoToFlag(country.iso)}
                                              </span>
                                              <span>{country.name}</span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSelectDestination(zone)
                                        }
                                        className="mt-1.5 w-full rounded-lg bg-cream px-2.5 py-1.5 text-left text-[11px] font-bold text-ink hover:bg-mint"
                                      >
                                        Select {zone.name}
                                      </button>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-ink/10 bg-cream/60 p-5">
                <div className="space-y-1.5 text-caption">
                  <div className="flex justify-between text-ink/75">
                    <span>Hair Subtotal</span>
                    <span className="font-bold text-ink">
                      {formatMoney(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink/75">
                    <span>
                      DHL Express (
                      {totalWeightKg <= 2
                        ? "0.5kg–2kg"
                        : `${totalWeightKg.toFixed(1)}kg`}
                      )
                    </span>
                    <span className="font-bold text-ink">
                      {formatMoney(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-extrabold text-ink">
                    <span>Total</span>
                    <span className="text-moss">{formatMoney(grandTotal)}</span>
                  </div>
                  {!isNgn && (
                    <p className="text-right text-[11px] font-semibold text-ink/55">
                      Billed in NGN: ₦{grandTotal.toLocaleString("en-NG")}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setStep("checkout")}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-pill bg-moss py-3.5 text-caption font-extrabold text-white shadow-md hover:bg-moss-dark"
                >
                  Proceed to Payment &amp; Delivery
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: DELIVERY ADDRESS & PAYSTACK / MANUAL PAYMENT CHANNELS */}
        {step === "checkout" && (
          <form
            onSubmit={handlePlaceOrder}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-4 overflow-x-hidden overflow-y-auto p-5 text-caption">
              {checkoutError && (
                <div className="rounded-xl border border-coral/30 bg-coral/10 p-3 font-semibold text-coral">
                  {checkoutError}
                </div>
              )}

              <div>
                <label className="block font-bold text-ink">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Chidinma Adeyemi"
                  className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-ink">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink">
                    WhatsApp / Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+44 7700 900077"
                    className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink">
                  Country &amp; City
                </label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-ink/15 bg-white px-3 py-2">
                  <span className="text-lg leading-none">
                    {isoToFlag(selectedCountry?.iso)}
                  </span>
                  <input
                    type="text"
                    required
                    value={shippingCountry}
                    onChange={(e) => setShippingCountry(e.target.value)}
                    placeholder="e.g. London, United Kingdom"
                    className="w-full focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink">
                  Full Street Delivery Address
                </label>
                <textarea
                  rows={2}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House number, street, postcode..."
                  className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2"
                />
              </div>

              {/* Payment Method Toggle: Paystack Instant vs Direct Transfer */}
              <div className="border-t border-ink/10 pt-3">
                <label className="flex items-center gap-1.5 font-extrabold text-ink">
                  <CreditCard className="h-4 w-4 text-moss" />
                  Payment Method
                </label>

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMode("paystack")}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      paymentMode === "paystack"
                        ? "border-moss bg-mint/50 text-moss-dark"
                        : "border-ink/15 bg-white text-ink/75 hover:border-moss"
                    }`}
                  >
                    <span className="block text-[12px] font-extrabold">
                      Paystack Instant
                    </span>
                    <span className="block text-[10px] font-semibold opacity-80">
                      Cards, Bank, USSD, Apple Pay
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode("manual")}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      paymentMode === "manual"
                        ? "border-moss bg-mint/50 text-moss-dark"
                        : "border-ink/15 bg-white text-ink/75 hover:border-moss"
                    }`}
                  >
                    <span className="block text-[12px] font-extrabold">
                      Direct Transfer
                    </span>
                    <span className="block text-[10px] font-semibold opacity-80">
                      NGN Bank, SWIFT, Remittance
                    </span>
                  </button>
                </div>

                {paymentMode === "paystack" ? (
                  <div className="mt-2.5 rounded-xl border border-moss/25 bg-mint/35 p-3 text-[11px] font-semibold leading-relaxed text-ink/80">
                    Pay securely with Visa, Mastercard, Verve, Bank Transfer, or
                    Apple Pay. International cards (UK, US, EU, Canada) are
                    automatically converted at checkout.
                  </div>
                ) : (
                  <>
                    {channels.length > 0 && (
                      <div className="mt-2.5">
                        <select
                          value={selectedChannelId}
                          onChange={(e) => setSelectedChannelId(e.target.value)}
                          className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 font-bold text-ink"
                        >
                          {channels.map((ch) => (
                            <option key={ch.id} value={ch.id}>
                              {ch.name}
                            </option>
                          ))}
                        </select>

                        {activeChannel && (
                          <div className="mt-2 rounded-xl border border-moss/25 bg-mint/40 p-3.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="break-words text-[12px] font-semibold leading-relaxed text-ink">
                                {activeChannel.instructions}
                              </p>
                              {activeChannel.account_number_or_handle && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyAccount(
                                      activeChannel.account_number_or_handle,
                                    )
                                  }
                                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-moss-dark shadow-2xs"
                                >
                                  {copiedText ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                  {copiedText ? "Copied" : "Copy"}
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-3">
                      <label className="block font-bold text-ink">
                        Transfer Reference / MTCN / Sender Name
                      </label>
                      <input
                        type="text"
                        required={paymentMode === "manual"}
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder="Paste transfer session ID, MTCN, or sender name"
                        className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="border-t border-ink/10 bg-cream/60 p-5">
              <div className="mb-3">
                <div className="flex items-center justify-between text-base font-extrabold text-ink">
                  <span>Amount Due</span>
                  <span className="text-moss">{formatMoney(grandTotal)}</span>
                </div>
                {!isNgn && (
                  <p className="text-right text-[11px] font-semibold text-ink/55">
                    Billed in NGN: ₦{grandTotal.toLocaleString("en-NG")}
                  </p>
                )}
              </div>

              <p className="mb-3 text-[11px] leading-snug text-ink/60">
                By submitting your order, you agree to our{" "}
                <a
                  href="/legal#terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-moss underline"
                >
                  Terms of Service
                </a>
                ,{" "}
                <a
                  href="/legal#returns"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-moss underline"
                >
                  Return Policy
                </a>
                , and{" "}
                <a
                  href="/legal#privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-moss underline"
                >
                  Privacy Notice
                </a>
                .
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-pill bg-coral py-3.5 text-caption font-extrabold text-white shadow-md hover:opacity-95 disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {paymentMode === "paystack"
                  ? `Pay ₦${grandTotal.toLocaleString("en-NG")} Now with Paystack`
                  : "Submit Order & Payment Reference"}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMATION */}
        {step === "confirmed" && (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-mint text-moss">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-ink">
              Thank You! Order Received
            </h3>
            <p className="mt-1 rounded-pill bg-cream px-4 py-1 text-caption font-extrabold text-moss">
              Reference: {confirmedOrderNumber}
            </p>
            <p className="mt-3 text-caption leading-relaxed text-ink/70">
              Our team is verifying your transfer reference now and will send
              your DHL Express tracking details via WhatsApp &amp; email.
            </p>
            <button
              type="button"
              onClick={() => {
                setStep("bag");
                dispatch(setCartOpen(false));
              }}
              className="mt-6 rounded-pill bg-moss px-6 py-3 text-caption font-extrabold text-white"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
