import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, LogOut, Package, ArrowLeft } from "lucide-react";
import axiosClient, { extractApiError } from "../api/axiosClient";
import { useAppDispatch, useAppSelector } from "../store";
import { logoutStaff } from "../store/slices/authSlice";

interface OrderItemRecord {
  id: string;
  product_name: string;
  selected_options: string;
  unit_price_ngn: string | number;
  quantity: number;
}

interface OrderRecord {
  id: string;
  order_number: string;
  shipping_country: string;
  shipping_zone_label: string;
  payment_method_label: string;
  payment_reference: string;
  total_ngn: string | number;
  shipping_fee_ngn: string | number;
  status: string;
  items: OrderItemRecord[];
  created_at: string;
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  PENDING_VERIFICATION: {
    label: "Pending Verification",
    className: "bg-coral/15 text-coral",
  },
  CONFIRMED: {
    label: "Payment Confirmed",
    className: "bg-mint text-moss-dark",
  },
  PROCESSING: {
    label: "In Production / Wigging",
    className: "bg-sun/30 text-ink",
  },
  DISPATCHED: {
    label: "Dispatched via DHL",
    className: "bg-moss/15 text-moss-dark",
  },
  DELIVERED: {
    label: "Delivered",
    className: "bg-ink/10 text-ink",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-coral/10 text-coral",
  },
};

const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((state) => state.auth);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    axiosClient
      .get<OrderRecord[]>("/orders/my-orders/")
      .then((res) => {
        if (!isMounted) return;
        const data = Array.isArray(res.data)
          ? res.data
          : (res.data as { results?: OrderRecord[] }).results || [];
        setOrders(data);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractApiError(err));
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token, navigate]);

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <main className="mx-auto min-h-[70vh] w-[90%] max-w-4xl py-10">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-caption font-bold text-moss hover:text-moss-dark"
      >
        <ArrowLeft className="h-4 w-4" />
        Continue Shopping
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            My Account
          </h1>
          <p className="text-caption text-ink/60">
            {user?.username} · {user?.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            dispatch(logoutStaff());
            navigate("/");
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 px-4 py-2 text-caption font-bold text-coral hover:bg-coral/10"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      {/* Order History Section */}
      <section className="mt-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">
            Order History ({orders.length})
          </h2>
          <Link
            to="/track-order"
            className="text-caption font-bold text-moss hover:text-moss-dark"
          >
            Need WhatsApp help?
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-ink/10 bg-white py-16 text-moss">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-coral/30 bg-coral/10 p-5 text-caption font-semibold text-coral">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-cream/50 p-10 text-center">
            <Package className="mx-auto h-8 w-8 text-moss" />
            <p className="mt-3 font-bold text-ink">No orders yet</p>
            <p className="mt-1 text-caption text-ink/60">
              Orders placed with <strong>{user?.email}</strong> will appear here
              automatically.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex rounded-xl bg-moss px-5 py-2.5 text-caption font-extrabold text-white hover:bg-moss-dark"
            >
              Shop Raw Hair &amp; Wigs
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => {
              const badge = STATUS_BADGE[ord.status] || {
                label: ord.status.replace(/_/g, " "),
                className: "bg-ink/10 text-ink",
              };

              return (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-ink/10 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-3">
                    <div>
                      <p className="font-extrabold text-moss">
                        {ord.order_number}
                      </p>
                      <p className="text-[12px] text-ink/55">
                        Placed {formatDate(ord.created_at)} ·{" "}
                        {ord.shipping_country} ({ord.shipping_zone_label})
                      </p>
                    </div>
                    <span
                      className={`rounded-pill px-3 py-1 text-[11px] font-extrabold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    {ord.items?.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-3 text-caption"
                      >
                        <div>
                          <p className="font-bold text-ink">
                            {item.quantity}x {item.product_name}
                          </p>
                          {item.selected_options && (
                            <p className="text-[11px] text-moss">
                              {item.selected_options}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 font-bold text-ink">
                          ₦
                          {(
                            Number(item.unit_price_ngn) * item.quantity
                          ).toLocaleString("en-NG")}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3 text-caption">
                    <p className="text-[11px] text-ink/60">
                      {ord.payment_method_label}
                      {ord.payment_reference
                        ? ` · Ref: ${ord.payment_reference}`
                        : ""}
                    </p>
                    <p className="font-extrabold text-ink">
                      Total: ₦{Number(ord.total_ngn).toLocaleString("en-NG")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default AccountPage;
