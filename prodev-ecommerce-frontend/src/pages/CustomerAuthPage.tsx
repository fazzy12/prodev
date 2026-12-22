import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, ArrowLeft } from "lucide-react";
import axiosClient, { extractApiError } from "../api/axiosClient";
import { useAppDispatch } from "../store";
import { fetchCurrentStaff } from "../store/slices/authSlice";

interface CustomerAuthPageProps {
  mode: "login" | "signup";
}

const CustomerAuthPage: React.FC<CustomerAuthPageProps> = ({ mode }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isSignup = mode === "signup";

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isSignup) {
        await axiosClient.post("/auth/register/", {
          username: username.trim(),
          email: email.trim(),
          password,
        });
      }

      const loginRes = await axiosClient.post<{
        access: string;
        refresh?: string;
      }>("/auth/login/", {
        email: email.trim(),
        password,
      });

      if (loginRes.data?.access) {
        localStorage.setItem("access_token", loginRes.data.access);
      }
      await dispatch(fetchCurrentStaff()).unwrap();
      navigate("/account");
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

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
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          {isSignup ? "Create Account" : "Sign In"}
        </h1>
        <p className="mt-1 text-caption text-ink/60">
          {isSignup
            ? "Create an account to view your orders and save checkout details."
            : "Sign in to check your order status and history."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-4 py-2.5 text-caption font-semibold text-coral">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isSignup && (
            <div>
              <label className="block text-[12px] font-bold text-ink">
                Full Name / Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. ada_okafor"
                className="mt-1 w-full rounded-xl border border-ink/15 px-3.5 py-2.5 text-caption focus:border-moss focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-[12px] font-bold text-ink">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-xl border border-ink/15 px-3.5 py-2.5 text-caption focus:border-moss focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-ink">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-ink/15 px-3.5 py-2.5 text-caption focus:border-moss focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-moss py-3 text-caption font-extrabold text-white transition-colors hover:bg-moss-dark disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSignup ? "Create Account" : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-center text-caption text-ink/65">
          {isSignup
            ? "Already have an account? "
            : "New to Nature's Wig Shop? "}
          <Link
            to={isSignup ? "/login" : "/signup"}
            className="font-bold text-moss hover:text-moss-dark"
          >
            {isSignup ? "Sign In" : "Create Account"}
          </Link>
        </p>
      </div>
    </main>
  );
};

export default CustomerAuthPage;
