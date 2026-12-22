import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Package } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../store";
import { logoutStaff } from "../store/slices/authSlice";

const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  return (
    <main className="mx-auto min-h-[70vh] w-[90%] max-w-3xl py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">My Account</h1>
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

      <div className="mt-6 rounded-2xl border border-ink/10 bg-cream/50 p-8 text-center">
        <Package className="mx-auto h-8 w-8 text-moss" />
        <p className="mt-3 font-bold text-ink">Need to check a recent order?</p>
        <p className="mt-1 text-caption text-ink/60">
          Use your Order Number from your checkout confirmation to check live
          delivery status.
        </p>
        <Link
          to="/track-order"
          className="mt-4 inline-flex rounded-xl bg-moss px-5 py-2.5 text-caption font-extrabold text-white hover:bg-moss-dark"
        >
          Track an Order
        </Link>
      </div>
    </main>
  );
};

export default AccountPage;
