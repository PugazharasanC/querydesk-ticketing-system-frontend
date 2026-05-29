import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../store/hooks";
import { logout } from "../store/authSlice";
import { useRBAC } from "../hooks/useRBAC";
import RoleGuard from "./RoleGuard";
import NotificationBell from "./NotificationBell";
import { useSSE } from "../hooks/useSSE";
import toast from "react-hot-toast";

interface Props {
  activeNav?: "dashboard" | "teams" | "users" | "profile";
}

export default function AppNavbar({ activeNav }: Props) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useRBAC();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Connect SSE for real-time updates
  useSSE();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
    toast.success("Logged out");
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navBtn = (label: string, path: string, key: string) => (
    <button
      onClick={() => navigate(path)}
      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
        activeNav === key
          ? "text-[#c8f04a] bg-[#c8f04a]/10 font-medium"
          : "text-[#5a5a7a] hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  return (
    <nav className="border-b border-white/5 bg-[#0d0d1a] px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          <div className="w-8 h-8 bg-[#c8f04a] rounded-lg flex items-center justify-center">
            <span
              className="text-[#0a0a0f] font-black text-base"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Q
            </span>
          </div>
          <span
            className="text-white font-bold text-lg tracking-tight"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            QueryDesk
          </span>
        </div>
        <div className="hidden md:flex items-center gap-1">
          {navBtn("Dashboard", "/dashboard", "dashboard")}
          <RoleGuard roles={["MANAGER", "ADMIN"]}>
            {navBtn("Teams", "/teams", "teams")}
          </RoleGuard>
          <RoleGuard roles={["ADMIN"]}>
            {navBtn("Users", "/admin/users", "users")}
          </RoleGuard>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <NotificationBell />

        {/* User menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="text-right hidden sm:block">
              <p className="text-white text-sm font-medium">{user?.name}</p>
              <p className="text-[#5a5a7a] text-xs">{user?.role}</p>
            </div>
            <div className="w-9 h-9 bg-[#c8f04a]/10 rounded-full flex items-center justify-center border border-white/5">
              <span className="text-[#c8f04a] text-sm font-bold">
                {user?.name?.[0]?.toUpperCase()}
              </span>
            </div>
            <span className="text-[#5a5a7a] text-xs hidden sm:block">▾</span>
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-12 w-48 bg-[#12121f] border border-white/10 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-white/5">
                <p className="text-white text-sm font-medium truncate">
                  {user?.name}
                </p>
                <p className="text-[#5a5a7a] text-xs truncate">{user?.role}</p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => {
                    navigate("/profile");
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm text-[#aaaacc] hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                >
                  <span>👤</span> My Profile
                </button>
                <button
                  onClick={() => {
                    navigate("/profile");
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm text-[#aaaacc] hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                >
                  <span>🔑</span> Change Password
                </button>
                <button
                  onClick={() => {
                    navigate("/notifications");
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm text-[#aaaacc] hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                >
                  <span>🔔</span> All Notifications
                </button>
              </div>
              <div className="border-t border-white/5 py-1">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors flex items-center gap-2"
                >
                  <span>↩</span> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
