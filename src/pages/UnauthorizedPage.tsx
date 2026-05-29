import { useNavigate } from "react-router-dom";
import { useRBAC } from "../hooks/useRBAC";

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const { role } = useRBAC();

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-6 font-sans">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');`}</style>

      <div className="text-center max-w-sm">
        <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">🔒</span>
        </div>

        <h1
          className="text-4xl font-black text-white tracking-tight mb-3"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          Access Denied
        </h1>

        <p className="text-[#8888aa] text-sm leading-relaxed mb-2">
          You don't have permission to view this page.
        </p>

        {role && (
          <p className="text-[#5a5a7a] text-xs mb-8">
            Your current role:{" "}
            <span className="text-[#c8f04a] font-medium">{role}</span>
          </p>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-[#c8f04a] text-[#0a0a0f] font-bold px-6 py-3 rounded-xl text-sm hover:bg-[#d4f55e] transition-all"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Go to Dashboard
          </button>
          <button
            onClick={() => navigate(-1)}
            className="border border-white/10 text-[#aaaacc] px-6 py-3 rounded-xl text-sm hover:border-white/20 hover:text-white transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
