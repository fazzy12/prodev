import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MessageCircle } from "lucide-react";

const TrackOrderPage: React.FC = () => {
  const [orderNumber, setOrderNumber] = useState("");

  const whatsappUrl = `https://wa.me/2348127675287?text=${encodeURIComponent(
    `Hello Nature's Wig Shop! I'd like to check the status of my order: ${orderNumber.trim() || "(Order Number)"}`,
  )}`;

  return (
    <main className="mx-auto flex min-h-[70vh] w-[90%] max-w-md flex-col justify-center py-12">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-caption font-bold text-moss hover:text-moss-dark"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Store
      </Link>

      <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-extrabold text-ink">Track an Order</h1>
        <p className="mt-1 text-caption text-ink/60">
          Enter your order number (e.g. NWS-2026-0001) to get an instant status
          update via our concierge line.
        </p>

        <input
          type="text"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order Number (e.g. NWS-...)"
          className="mt-5 w-full rounded-xl border border-ink/15 px-3.5 py-2.5 text-caption focus:border-moss focus:outline-none"
        />

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-moss py-3 text-caption font-extrabold text-white hover:bg-moss-dark"
        >
          <MessageCircle className="h-4 w-4" />
          Check Status on WhatsApp
        </a>
      </div>
    </main>
  );
};

export default TrackOrderPage;
