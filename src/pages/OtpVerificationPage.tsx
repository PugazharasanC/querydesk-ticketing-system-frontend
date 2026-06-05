import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppDispatch } from "../store/hooks";
import { setCredentials } from "../store/authSlice";
import { getErrorMessage } from "../utils/apiErrorHandler";

export default function OtpVerificationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  // Email passed from RegisterPage via router state
  const email = (location.state as any)?.email ?? "";
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return; // digits only
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    // Auto-focus next input
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async () => {
    const otpString = otp.join("");
    if (otpString.length < 6) {
      toast.error("Please enter all 6 digits");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api/auth/verify-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp: otpString }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Verification failed");

      dispatch(
        setCredentials({
          token: data.token,
          user: {
            id: data.id,
            name: data.name,
            email: data.email,
            role: data.role,
          },
        }),
      );
      toast.success("Email verified! Welcome to QueryDesk 🎉");
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Invalid OTP"));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api/auth/resend-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      if (!res.ok) throw new Error("Failed to resend OTP");
      toast.success("New OTP sent to your email");
      setOtp(["", "", "", "", "", ""]);
      setCountdown(60);
      inputRefs.current[0]?.focus();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to resend OTP"));
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    navigate("/register", { replace: true });
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-6 font-sans">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');`}</style>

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
          {/* Icon */}
          <div className="w-14 h-14 bg-[#c8f04a]/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <span className="text-2xl">📧</span>
          </div>

          <div className="text-center mb-7">
            <h2
              className="text-2xl font-black text-white tracking-tight mb-2"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Verify your email
            </h2>
            <p className="text-[#8888aa] text-sm">We sent a 6-digit OTP to</p>
            <p className="text-white text-sm font-medium mt-0.5">{email}</p>
          </div>

          {/* OTP inputs */}
          <div className="flex gap-2 justify-center mb-6" onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className="w-11 h-12 text-center text-white text-xl font-bold bg-[#0a0a0f] border border-white/5 rounded-xl focus:outline-none focus:border-[#c8f04a] focus:ring-2 focus:ring-[#c8f04a]/20 transition-all"
              />
            ))}
          </div>

          {/* Verify button */}
          <button
            onClick={handleSubmit}
            disabled={loading || otp.join("").length < 6}
            className="w-full bg-[#c8f04a] text-[#0a0a0f] font-bold py-3.5 rounded-xl text-sm hover:bg-[#d4f55e] transition-all disabled:opacity-40 disabled:cursor-not-allowed mb-4"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-[#0a0a0f]/30 border-t-[#0a0a0f] rounded-full animate-spin" />
                Verifying...
              </span>
            ) : (
              "Verify Email"
            )}
          </button>

          {/* Resend */}
          <div className="text-center">
            {countdown > 0 ? (
              <p className="text-[#5a5a7a] text-sm">
                Resend OTP in{" "}
                <span className="text-[#aaaacc]">{countdown}s</span>
              </p>
            ) : (
              <button
                onClick={handleResend}
                disabled={resending}
                className="text-[#c8f04a] text-sm font-medium hover:underline disabled:opacity-50"
              >
                {resending ? "Sending..." : "Resend OTP"}
              </button>
            )}
          </div>

          <div className="mt-5 pt-5 border-t border-white/5 text-center">
            <button
              onClick={() => navigate("/login")}
              className="text-[#5a5a7a] text-sm hover:text-white transition-colors"
            >
              ← Back to sign in
            </button>
          </div>
        </div>
      </div>

      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
}
