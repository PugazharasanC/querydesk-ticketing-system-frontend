import { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useForgotPasswordMutation } from "../api/authApi";
import { getErrorMessage } from "../utils/apiErrorHandler";

const validationSchema = Yup.object({
  email: Yup.string().email("Invalid email").required("Email is required"),
});

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema,
    onSubmit: async (values) => {
      try {
        await forgotPassword(values).unwrap();
        setSubmitted(true);
      } catch (err) {
        toast.error(
          getErrorMessage(err, "Something went wrong. Please try again."),
        );
      }
    },
  });

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-6 font-sans">
      <div className="w-full max-w-sm animate-[fadeUp_0.6s_ease_forwards]">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-10 justify-center">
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

        <div className="bg-[#12121f] border border-white/5 rounded-2xl p-8">
          {!submitted ? (
            <>
              <div className="mb-7">
                <h2
                  className="text-3xl font-black text-white tracking-[-1px] mb-2"
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  Forgot password?
                </h2>
                <p className="text-[#5a5a7a] text-sm leading-relaxed">
                  Enter your email and we'll send you a link to reset your
                  password.
                </p>
              </div>

              <form
                onSubmit={formik.handleSubmit}
                className="flex flex-col gap-5"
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
                    className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3.5 text-white text-sm placeholder-[#4a4a5a] transition-all focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] ${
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

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#c8f04a] text-[#0a0a0f] font-bold py-4 rounded-xl text-sm tracking-tight transition-all hover:bg-[#d4f55e] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-[#0a0a0f]/30 border-t-[#0a0a0f] rounded-full animate-spin" />
                      Sending link...
                    </span>
                  ) : (
                    "Send reset link →"
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Success state */
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-[#c8f04a]/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <span className="text-3xl">📧</span>
              </div>
              <h3
                className="text-2xl font-black text-white tracking-tight mb-3"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Check your inbox
              </h3>
              <p className="text-[#8888aa] text-sm leading-relaxed mb-2">
                If an account exists for{" "}
                <span className="text-white font-medium">
                  {formik.values.email}
                </span>
                , you'll receive a reset link shortly.
              </p>
              <p className="text-[#5a5a7a] text-xs mb-6">
                The link expires in 15 minutes. Check your spam folder if you
                don't see it.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="text-[#c8f04a] text-sm font-medium hover:underline"
              >
                Try a different email
              </button>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-white/5 text-center">
            <Link
              to="/login"
              className="text-[#5a5a7a] text-sm hover:text-[#c8f04a] transition-colors"
            >
              ← Back to sign in
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}
