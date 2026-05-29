import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useLoginMutation } from "../api/authApi";
import { setCredentials } from "../store/authSlice";
import { useAppDispatch } from "../store/hooks";
import type { AuthResponse } from "../api/authApi";

const validationSchema = Yup.object({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

// Role-based redirect after login
function getRedirectPath(role: AuthResponse["role"]): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard";
    case "MANAGER":
      return "/dashboard";
    case "AGENT":
      return "/dashboard";
    case "CUSTOMER":
      return "/dashboard";
    default:
      return "/dashboard";
  }
  // When admin/manager pages are built, update these:
  // case 'ADMIN': return '/admin/users';
  // case 'MANAGER': return '/manager/teams';
}

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const result = await login(values).unwrap();
        dispatch(
          setCredentials({
            token: result.token,
            user: {
              id: result.id,
              name: result.name,
              email: result.email,
              role: result.role,
            },
          }),
        );
        toast.success(`Welcome back, ${result.name}!`);
        navigate(getRedirectPath(result.role), { replace: true });
      } catch (err: any) {
        toast.error(err?.data?.message || "Invalid email or password");
      }
    },
  });

  return (
    <div className="flex min-h-screen bg-[#0a0a0f] font-sans">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between flex-1 px-14 py-12 bg-[#0d0d1a] border-r border-white/5 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(rgba(200,240,74,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(200,240,74,0.04) 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
        <div className="flex items-center gap-3 z-10">
          <div className="w-10 h-10 bg-[#c8f04a] rounded-xl flex items-center justify-center">
            <span
              className="text-[#0a0a0f] font-black text-xl"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Q
            </span>
          </div>
          <span
            className="text-white font-bold text-xl tracking-tight"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            QueryDesk
          </span>
        </div>
        <div className="z-10">
          <h1
            className="text-6xl font-black text-white leading-[1.05] tracking-[-3px] mb-5"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Support that
            <br />
            <em className="not-italic text-[#c8f04a]">actually works.</em>
          </h1>
          <p className="text-[#8888aa] text-lg font-light leading-relaxed max-w-sm">
            Manage tickets, teams, and customer conversations — all in one
            place.
          </p>
        </div>
        <div className="flex gap-10 z-10">
          {[
            ["12k+", "Tickets resolved"],
            ["98%", "Satisfaction rate"],
            ["< 2h", "Avg response"],
          ].map(([val, label]) => (
            <div key={label} className="flex flex-col gap-1">
              <span
                className="text-[#c8f04a] text-3xl font-black tracking-tight"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                {val}
              </span>
              <span className="text-[#5a5a7a] text-xs uppercase tracking-widest">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex flex-1 items-center justify-center px-8 py-12 bg-[#0a0a0f]">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-9 h-9 bg-[#c8f04a] rounded-xl flex items-center justify-center">
              <span
                className="text-[#0a0a0f] font-black text-lg"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Q
              </span>
            </div>
            <span
              className="text-white font-bold text-lg"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              QueryDesk
            </span>
          </div>

          <div className="mb-9">
            <h2
              className="text-4xl font-black text-white tracking-[-1.5px] mb-2"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Sign in
            </h2>
            <p className="text-[#5a5a7a] text-sm">
              Enter your credentials to continue
            </p>
          </div>

          <form
            onSubmit={formik.handleSubmit}
            className="flex flex-col gap-5 mb-7"
          >
            <div className="flex flex-col gap-2">
              <label className="text-[#aaaacc] text-xs font-medium tracking-wide uppercase">
                Email address
              </label>
              <input
                name="email"
                type="email"
                placeholder="you@company.com"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                autoComplete="email"
                className={`w-full bg-[#12121f] border rounded-xl px-4 py-3.5 text-white text-sm placeholder-[#4a4a5a] transition-all focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] ${
                  formik.touched.email && formik.errors.email
                    ? "border-red-500"
                    : "border-white/5"
                }`}
              />
              {formik.touched.email && formik.errors.email && (
                <span className="text-red-400 text-xs">
                  {formik.errors.email}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-[#aaaacc] text-xs font-medium tracking-wide uppercase">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[#c8f04a] text-xs hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  autoComplete="current-password"
                  className={`w-full bg-[#12121f] border rounded-xl px-4 py-3.5 pr-12 text-white text-sm placeholder-[#4a4a5a] transition-all focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] ${
                    formik.touched.password && formik.errors.password
                      ? "border-red-500"
                      : "border-white/5"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5a5a7a] hover:text-white transition-colors text-sm"
                  tabIndex={-1}
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
              {formik.touched.password && formik.errors.password && (
                <span className="text-red-400 text-xs">
                  {formik.errors.password}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-[#c8f04a] text-[#0a0a0f] font-bold py-4 rounded-xl text-sm tracking-tight transition-all hover:bg-[#d4f55e] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#0a0a0f]/30 border-t-[#0a0a0f] rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                "Sign in →"
              )}
            </button>
          </form>

          <p className="text-center text-[#5a5a7a] text-sm">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-[#c8f04a] font-medium hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800;900&display=swap');
      `}</style>
    </div>
  );
}
