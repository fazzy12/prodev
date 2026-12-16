import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  RefreshCw,
  Lock,
  Globe,
  Scale,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import CartDrawer from "../components/layout/CartDrawer";
import Footer from "../components/layout/Footer";

const LegalPoliciesPage: React.FC = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace("#", ""));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [hash]);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <CartDrawer />

      <main className="mx-auto w-[90%] max-w-4xl py-10">
        {/* Back Breadcrumb */}
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-caption font-bold text-moss transition-colors hover:text-moss-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Nature&apos;s Wig Shop
        </Link>

        {/* Page Header */}
        <div className="rounded-card border border-ink/10 bg-white p-6 shadow-sm sm:p-10">
          <span className="inline-block rounded-pill bg-mint px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-moss-dark">
            Consumer Rights &amp; Data Protection
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Store Policies, Terms &amp; Privacy Notice
          </h1>
          <p className="mt-2 text-caption leading-relaxed text-ink/70">
            Last Updated: December 2026 · Governed by the Laws of the Federal
            Republic of Nigeria, including the{" "}
            <strong className="font-bold text-ink">
              Federal Competition and Consumer Protection Act (FCCPA), 2018
            </strong>{" "}
            and the{" "}
            <strong className="font-bold text-ink">
              Nigeria Data Protection Act (NDPA), 2023
            </strong>
            .
          </p>

          {/* Quick Jump Anchor Pills */}
          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-ink/10 pt-5">
            <a
              href="#terms"
              className="inline-flex items-center gap-1.5 rounded-pill border border-ink/15 bg-cream px-4 py-2 text-caption font-bold text-ink transition-colors hover:border-moss hover:bg-mint/50"
            >
              <FileText className="h-3.5 w-3.5 text-moss" />
              1. Terms of Service
            </a>
            <a
              href="#returns"
              className="inline-flex items-center gap-1.5 rounded-pill border border-ink/15 bg-cream px-4 py-2 text-caption font-bold text-ink transition-colors hover:border-moss hover:bg-mint/50"
            >
              <RefreshCw className="h-3.5 w-3.5 text-moss" />
              2. Returns, Refunds &amp; Hygiene
            </a>
            <a
              href="#privacy"
              className="inline-flex items-center gap-1.5 rounded-pill border border-ink/15 bg-cream px-4 py-2 text-caption font-bold text-ink transition-colors hover:border-moss hover:bg-mint/50"
            >
              <Lock className="h-3.5 w-3.5 text-moss" />
              3. Privacy Policy (NDPA)
            </a>
          </div>

          <div className="mt-10 space-y-12">
            {/* ============================================================
                SECTION 1: TERMS OF SERVICE (FCCPA 2018 COMPLIANT)
               ============================================================ */}
            <section id="terms" className="scroll-mt-28 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-ink/10 pb-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint text-moss-dark">
                  <FileText className="h-4 w-4" />
                </span>
                <h2 className="text-xl font-extrabold text-ink">
                  1. Terms of Service &amp; Conditions of Sale
                </h2>
              </div>

              <div className="space-y-3 text-[14px] leading-relaxed text-ink/80">
                <p>
                  <strong className="font-bold text-ink">
                    1.1 Who We Are:
                  </strong>{" "}
                  These Terms govern all purchases made on{" "}
                  <strong className="font-bold text-ink">
                    Nature&apos;s Wig Shop
                  </strong>{" "}
                  (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;), a
                  luxury raw hair and custom wig retailer operating in the
                  Federal Republic of Nigeria (Onitsha &amp; Lagos). By placing
                  an order, you agree to these plain-language terms in
                  accordance with Section 114 of the FCCPA 2018.
                </p>

                <p>
                  <strong className="font-bold text-ink">
                    1.2 Pricing &amp; Multi-Currency Display (FCCPA Section
                    115):
                  </strong>{" "}
                  All hair units, custom wigging add-ons, and shipping rates are
                  priced in{" "}
                  <strong className="font-bold text-ink">
                    Nigerian Naira (₦ / NGN)
                  </strong>
                  . Where you select another display currency (such as USD, GBP,
                  EUR, or CAD) in our storefront currency switcher, converted
                  figures are real-time estimates for your convenience. Your
                  final invoice and bank transfer or card settlement amount are
                  clearly itemized in Naira (₦) before you submit payment, with
                  no hidden fees.
                </p>

                <p>
                  <strong className="font-bold text-ink">
                    1.3 Product Accuracy &amp; Hair Care Disclosure (FCCPA
                    Sections 116 &amp; 128):
                  </strong>{" "}
                  Every product listing specifies hair origin, bundle weight
                  (e.g., 300g sets or 1.0kg packaged wig units), lace dimension
                  (13x4 or 13x6 HD), and production lead time. Because raw
                  single-donor human hair is a natural product, slight natural
                  variations in wave or curl pattern may occur.{" "}
                  <strong className="font-bold text-ink">
                    Important Notice:
                  </strong>{" "}
                  Once you or your stylist chemically bleach, dye, cut the lace,
                  or apply excessive heat to a unit after delivery, we cannot
                  accept liability for chemical or heat damage caused during
                  third-party styling.
                </p>

                <p>
                  <strong className="font-bold text-ink">
                    1.4 Order Verification, Production &amp; Cancellations
                    (FCCPA Section 120):
                  </strong>{" "}
                  Orders paid via bank transfer or international remittance
                  enter processing once our team confirms receipt of funds.
                  Ready-to-ship units dispatch within 24–48 business hours;
                  custom-constructed wigs require the production window stated
                  on the product page. You may cancel an order free of charge
                  before dispatch or before custom wig construction begins.
                  Where custom wigging has already commenced on a bespoke order,
                  cancellation is subject only to a reasonable fee covering
                  materials and labour already incurred (waived in cases of
                  death or hospitalisation as required by Section 120(3) of the
                  FCCPA).
                </p>

                <p>
                  <strong className="font-bold text-ink">
                    1.5 Worldwide DHL Express &amp; Destination Customs (FCCPA
                    Section 128):
                  </strong>{" "}
                  Shipping fees are calculated automatically by total parcel
                  weight (0.5kg–2.0kg and 2.5kg+) and destination zone.{" "}
                  <strong className="font-bold text-ink">
                    Conspicuous Notice for International Buyers:
                  </strong>{" "}
                  Orders shipped outside Nigeria (including the UK, USA, Canada,
                  Europe, Africa, and the UAE) may be subject to import duties,
                  VAT, or customs clearance charges imposed by your destination
                  country&apos;s customs authority. Those local destination
                  taxes are the responsibility of the recipient.
                </p>

                <p>
                  <strong className="font-bold text-ink">
                    1.6 Customer Reviews &amp; Testimonials (FCCPA Section 126):
                  </strong>{" "}
                  Reviews published on our storefront are submitted directly by
                  customers. By posting a review, you confirm that your feedback
                  reflects your genuine experience and grant us permission to
                  display your review, first name/initials, and city/country on
                  our website.
                </p>
              </div>
            </section>

            {/* ============================================================
                SECTION 2: RETURNS, REFUNDS & HYGIENE (FCCPA SECTIONS 122, 129, 132)
               ============================================================ */}
            <section id="returns" className="scroll-mt-28 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-ink/10 pb-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint text-moss-dark">
                  <RefreshCw className="h-4 w-4" />
                </span>
                <h2 className="text-xl font-extrabold text-ink">
                  2. Return, Refund &amp; Hygiene Policy
                </h2>
              </div>

              <div className="space-y-3 text-[14px] leading-relaxed text-ink/80">
                <p>
                  <strong className="font-bold text-ink">
                    2.1 Your Statutory Rights Under Nigerian Law (FCCPA Sections
                    122 &amp; 132):
                  </strong>{" "}
                  Nothing in our store policies waives your statutory consumer
                  rights under the FCCPA 2018. You are entitled to return any
                  hair unit and receive a full refund, repair, or replacement at
                  our expense if:
                </p>

                <ul className="ml-5 list-disc space-y-1.5">
                  <li>
                    The hair unit arrives{" "}
                    <strong className="font-bold text-ink">
                      defective, damaged, or not of merchantable quality
                    </strong>{" "}
                    (reportable within 3 months of delivery under Section 132(2)
                    of the FCCPA); or
                  </li>
                  <li>
                    The item delivered{" "}
                    <strong className="font-bold text-ink">
                      does not match your order description
                    </strong>{" "}
                    (for example, wrong length, wrong lace dimension, or wrong
                    texture).
                  </li>
                </ul>

                <p>
                  <strong className="font-bold text-ink">
                    2.2 Voluntary Exchanges &amp; Hygiene Conditions:
                  </strong>{" "}
                  Because wigs and hair extensions are intimate hygienic wear,
                  for non-defective size or style exchanges requested within{" "}
                  <strong className="font-bold text-ink">
                    7 days of delivery
                  </strong>
                  , the item must be returned in its exact original condition:
                  unworn, unwashed, unbrushed, unaltered, with the{" "}
                  <strong className="font-bold text-ink">
                    HD lace completely uncut
                  </strong>{" "}
                  and all original tags, hairnets, and satin packaging intact.
                  Return courier costs for non-defective preference exchanges
                  are borne by the buyer.
                </p>

                <p>
                  <strong className="font-bold text-ink">
                    2.3 How to Initiate a Return or Complaint:
                  </strong>{" "}
                  Contact our Stylist &amp; Client Care team via WhatsApp/Phone
                  at{" "}
                  <strong className="font-bold text-ink">
                    +234 (0) 800 589 6677
                  </strong>{" "}
                  with your Order Reference Number (e.g.,{" "}
                  <code className="rounded bg-cream px-1.5 py-0.5 text-xs font-bold">
                    NWS-...
                  </code>
                  ) and clear photos/video of the item. Approved refunds are
                  processed back to your original payment account within{" "}
                  <strong className="font-bold text-ink">
                    5 to 7 business days
                  </strong>{" "}
                  of inspection. You also retain the right to refer unresolved
                  complaints to the Federal Competition and Consumer Protection
                  Commission (FCCPC).
                </p>
              </div>
            </section>

            {/* ============================================================
                SECTION 3: PRIVACY POLICY (NDPA 2023 COMPLIANT)
               ============================================================ */}
            <section id="privacy" className="scroll-mt-28 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-ink/10 pb-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint text-moss-dark">
                  <Lock className="h-4 w-4" />
                </span>
                <h2 className="text-xl font-extrabold text-ink">
                  3. Privacy Policy (Nigeria Data Protection Act 2023)
                </h2>
              </div>

              <div className="space-y-3 text-[14px] leading-relaxed text-ink/80">
                <p>
                  <strong className="font-bold text-ink">
                    3.1 Data Controller &amp; Information We Collect (NDPA
                    Sections 24 &amp; 27):
                  </strong>{" "}
                  Nature&apos;s Wig Shop is the Data Controller responsible for
                  personal data collected through this website. We collect only
                  the minimum information required to process your orders and
                  display verified reviews:
                </p>

                <ul className="ml-5 list-disc space-y-1.5">
                  <li>
                    <strong className="font-bold text-ink">
                      Order &amp; Delivery Details:
                    </strong>{" "}
                    Full name, email address, WhatsApp/phone number, delivery
                    country, street address, and payment transfer reference.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Product Reviews:
                    </strong>{" "}
                    Display name, optional city/country, star rating, and
                    written feedback.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Region &amp; Currency Preferences:
                    </strong>{" "}
                    Your browser timezone/language is checked locally on your
                    device to suggest your country and currency, and your manual
                    selection is saved in your browser&apos;s{" "}
                    <code className="rounded bg-cream px-1.5 py-0.5 text-xs">
                      localStorage
                    </code>
                    . We do not log or sell personal IP tracking profiles, and
                    we never ask for your BVN, bank PIN, or card passwords.
                  </li>
                </ul>

                <p>
                  <strong className="font-bold text-ink">
                    3.2 Lawful Basis for Processing (NDPA Section 25):
                  </strong>{" "}
                  We process your checkout and delivery information because it
                  is{" "}
                  <strong className="font-bold text-ink">
                    necessary for the performance of a contract
                  </strong>{" "}
                  (Section 25(1)(b)(i)) to verify payment, craft/pack your hair
                  order, and deliver it to you, as well as to comply with
                  Nigerian tax and accounting record obligations (Section
                  25(1)(b)(ii)). Public product reviews are published based on
                  your{" "}
                  <strong className="font-bold text-ink">
                    affirmative consent
                  </strong>{" "}
                  (Section 25(1)(a) &amp; Section 26) when you submit the review
                  form.
                </p>

                <p>
                  <strong className="font-bold text-ink">
                    3.3 Third-Party Processors &amp; Cross-Border Transfers
                    (NDPA Sections 29 &amp; 43):
                  </strong>{" "}
                  To fulfill your order, we share relevant details strictly with
                  trusted service providers:
                </p>

                <ul className="ml-5 list-disc space-y-1.5">
                  <li>
                    <strong className="font-bold text-ink">
                      Courier &amp; Logistics Partners (e.g., DHL Express):
                    </strong>{" "}
                    Receives your name, phone number, and street address solely
                    to deliver your parcel and send tracking updates (permitted
                    for international deliveries under NDPA Section 43(1)(b)).
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Payment &amp; Cloud Infrastructure Providers:
                    </strong>{" "}
                    Encrypted hosting, database, and payment verification
                    partners bound by strict confidentiality and security
                    safeguards.
                  </li>
                </ul>

                <p>
                  <strong className="font-bold text-ink">
                    3.4 Data Security &amp; Retention (NDPA Sections 24 &amp;
                    39):
                  </strong>{" "}
                  All data transmitted between your browser and our servers is
                  encrypted via HTTPS/TLS, and staff access to order records is
                  protected by role-based authentication. Order and invoice
                  records are retained for up to 6 years to satisfy Nigerian
                  statutory tax and audit laws, after which they are securely
                  deleted or anonymised.
                </p>

                <p>
                  <strong className="font-bold text-ink">
                    3.5 Your Rights Under the NDPA 2023 (Sections 34–36):
                  </strong>{" "}
                  As a data subject, you have the right to: (a) request a copy
                  of the personal data we hold about you; (b) request correction
                  of inaccurate contact or delivery details; (c) request
                  deletion of your review or personal data where no legal
                  retention duty applies; (d) withdraw consent or object to
                  marketing messages at any time; and (e) lodge a complaint with
                  the{" "}
                  <strong className="font-bold text-ink">
                    Nigeria Data Protection Commission (NDPC)
                  </strong>{" "}
                  if you believe your privacy rights have been infringed.
                </p>
              </div>
            </section>
          </div>

          {/* Bottom Assurance Strip */}
          <div className="mt-10 grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-cream p-4 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 text-caption">
              <ShieldCheck className="h-5 w-5 shrink-0 text-moss" />
              <span className="font-bold text-ink">
                FCCPA 2018 Consumer Protected
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-caption">
              <Scale className="h-5 w-5 shrink-0 text-moss" />
              <span className="font-bold text-ink">
                NDPA 2023 Data Compliant
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-caption">
              <Globe className="h-5 w-5 shrink-0 text-moss" />
              <span className="font-bold text-ink">
                Tracked Worldwide DHL Delivery
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LegalPoliciesPage;
