import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Loader2, ShieldAlert } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../store";
import { loginStaff } from "../store/slices/authSlice";
import Footer from "../components/layout/Footer";

const StaffLoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, status, error } = useAppSelector((state) => state.auth);

  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (user?.is_staff) {
      navigate("/staff/dashboard");
    }
  }, [user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(loginStaff({ emailOrUsername, password }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <div className="flex flex-1 flex-col justify-center px-4 py-12">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-caption font-bold text-moss hover:text-moss-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Storefront
          </Link>

          <div className="rounded-card border border-ink/10 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-moss-dark">
                <Lock className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-ink">
                  Nature&apos;s Wig Shop Staff Portal
                </h1>
                <p className="text-caption text-ink/60">
                  Nature&apos;s Wig Shop · Owner &amp; Team CMS
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-coral/30 bg-coral/10 p-3.5 text-caption font-semibold text-coral">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-caption font-bold text-ink">
                  Staff Email or Username
                </label>
                <input
                  type="text"
                  required
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder="owner@natureswishop.com"
                  className="mt-1.5 w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-[14px] text-ink focus:border-moss focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-caption font-bold text-ink">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-[14px] text-ink focus:border-moss focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === "loading"}
                className="btn-primary mt-2 w-full justify-center py-3 text-[14px] font-bold"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Enter Storefront CMS"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default StaffLoginPage;
