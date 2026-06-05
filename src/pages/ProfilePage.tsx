import { useFormik } from "formik";
import * as Yup from "yup";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
} from "../api/profileApi";
import { useAppDispatch } from "../store/hooks";
import { setCredentials } from "../store/authSlice";
import { useAppSelector } from "../store/hooks";
import AppNavbar from "../components/AppNavbar";
import { getErrorMessage } from "../utils/apiErrorHandler";

const roleColors: Record<string, string> = {
  CUSTOMER: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  AGENT: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
  MANAGER: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
  ADMIN: "bg-[#c8f04a]/10 text-[#c8f04a] border border-[#c8f04a]/20",
};

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);
  const token = useAppSelector((s) => s.auth.token);
  const { data: profile, isLoading } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();
  const [changePassword] = useChangePasswordMutation();
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // Profile form
  const profileFormik = useFormik({
    enableReinitialize: true,
    initialValues: { name: profile?.name ?? "" },
    validationSchema: Yup.object({
      name: Yup.string()
        .min(2, "Min 2 characters")
        .required("Name is required"),
    }),
    onSubmit: async (values) => {
      try {
        const updated = await updateProfile({ name: values.name }).unwrap();
        // Update auth store so navbar reflects new name instantly
        if (authUser && token) {
          dispatch(
            setCredentials({
              token,
              user: { ...authUser, name: updated.name },
            }),
          );
        }
        toast.success("Profile updated");
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to update profile"));
      }
    },
  });

  // Password form
  const passwordFormik = useFormik({
    initialValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      currentPassword: Yup.string().required("Current password is required"),
      newPassword: Yup.string()
        .min(6, "Min 6 characters")
        .required("New password is required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword")], "Passwords do not match")
        .required("Please confirm your new password"),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        await changePassword(values).unwrap();
        toast.success("Password changed successfully");
        resetForm();
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Failed to change password"));
      }
    },
  });

  if (isLoading)
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <span className="w-8 h-8 border-2 border-white/10 border-t-[#c8f04a] rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen bg-[#0a0a0f] font-sans">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');`}</style>
      <AppNavbar />

      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center gap-5 mb-8">
          <div className="w-16 h-16 bg-[#c8f04a]/10 rounded-2xl flex items-center justify-center shrink-0">
            <span
              className="text-[#c8f04a] text-2xl font-black"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {profile?.name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div>
            <h1
              className="text-2xl font-black text-white tracking-tight"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {profile?.name}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColors[profile?.role ?? "CUSTOMER"]}`}
              >
                {profile?.role}
              </span>
              <span className="text-[#5a5a7a] text-xs">{profile?.email}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5 mb-6">
          {(["profile", "password"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? "text-[#c8f04a] border-b-2 border-[#c8f04a]"
                  : "text-[#5a5a7a] hover:text-white"
              }`}
            >
              {tab === "profile" ? "Profile Info" : "Change Password"}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="bg-[#12121f] border border-white/5 rounded-2xl p-6">
            <h2
              className="text-white font-bold text-sm mb-5"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Personal Information
            </h2>

            <form
              onSubmit={profileFormik.handleSubmit}
              className="flex flex-col gap-5"
            >
              {/* Name */}
              <div className="flex flex-col gap-2">
                <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
                  Full Name
                </label>
                <input
                  name="name"
                  type="text"
                  value={profileFormik.values.name}
                  onChange={profileFormik.handleChange}
                  onBlur={profileFormik.handleBlur}
                  className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all ${
                    profileFormik.touched.name && profileFormik.errors.name
                      ? "border-red-500"
                      : "border-white/5"
                  }`}
                />
                {profileFormik.touched.name && profileFormik.errors.name && (
                  <span className="text-red-400 text-xs">
                    {profileFormik.errors.name}
                  </span>
                )}
              </div>

              {/* Email — read only */}
              <div className="flex flex-col gap-2">
                <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile?.email ?? ""}
                  disabled
                  className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-[#5a5a7a] text-sm cursor-not-allowed opacity-60"
                />
                <p className="text-[#3a3a5a] text-xs">
                  Email cannot be changed
                </p>
              </div>

              {/* Role — read only */}
              <div className="flex flex-col gap-2">
                <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
                  Role
                </label>
                <div className="flex items-center gap-3 bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColors[profile?.role ?? "CUSTOMER"]}`}
                  >
                    {profile?.role}
                  </span>
                  <span className="text-[#5a5a7a] text-xs">
                    Assigned by administrator
                  </span>
                </div>
              </div>

              {/* Member since */}
              <div className="flex flex-col gap-2">
                <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
                  Member Since
                </label>
                <input
                  type="text"
                  value={
                    profile?.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString(
                          "en-US",
                          { year: "numeric", month: "long", day: "numeric" },
                        )
                      : ""
                  }
                  disabled
                  className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-[#5a5a7a] text-sm cursor-not-allowed opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={profileFormik.isSubmitting || !profileFormik.dirty}
                className="w-full bg-[#c8f04a] text-[#0a0a0f] font-bold py-3 rounded-xl text-sm hover:bg-[#d4f55e] transition-all disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                {profileFormik.isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        )}

        {/* Password Tab */}
        {activeTab === "password" && (
          <div className="bg-[#12121f] border border-white/5 rounded-2xl p-6">
            <h2
              className="text-white font-bold text-sm mb-2"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Change Password
            </h2>
            <p className="text-[#5a5a7a] text-xs mb-5">
              Make sure your new password is at least 6 characters and different
              from the current one.
            </p>

            <form
              onSubmit={passwordFormik.handleSubmit}
              className="flex flex-col gap-5"
            >
              {[
                {
                  name: "currentPassword",
                  label: "Current Password",
                  show: showCurrentPw,
                  toggle: () => setShowCurrentPw(!showCurrentPw),
                },
                {
                  name: "newPassword",
                  label: "New Password",
                  show: showNewPw,
                  toggle: () => setShowNewPw(!showNewPw),
                },
                {
                  name: "confirmPassword",
                  label: "Confirm New Password",
                  show: showConfirmPw,
                  toggle: () => setShowConfirmPw(!showConfirmPw),
                },
              ].map(({ name, label, show, toggle }) => (
                <div key={name} className="flex flex-col gap-2">
                  <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
                    {label}
                  </label>
                  <div className="relative">
                    <input
                      name={name}
                      type={show ? "text" : "password"}
                      placeholder="••••••••"
                      value={(passwordFormik.values as any)[name]}
                      onChange={passwordFormik.handleChange}
                      onBlur={passwordFormik.handleBlur}
                      className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all ${
                        (passwordFormik.touched as any)[name] &&
                        (passwordFormik.errors as any)[name]
                          ? "border-red-500"
                          : "border-white/5"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={toggle}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5a5a7a] hover:text-white transition-colors text-sm"
                      tabIndex={-1}
                    >
                      {show ? "🙈" : "👁"}
                    </button>
                  </div>
                  {(passwordFormik.touched as any)[name] &&
                    (passwordFormik.errors as any)[name] && (
                      <span className="text-red-400 text-xs">
                        {(passwordFormik.errors as any)[name]}
                      </span>
                    )}
                </div>
              ))}

              <button
                type="submit"
                disabled={passwordFormik.isSubmitting}
                className="w-full bg-[#c8f04a] text-[#0a0a0f] font-bold py-3 rounded-xl text-sm hover:bg-[#d4f55e] transition-all disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                {passwordFormik.isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-[#0a0a0f]/30 border-t-[#0a0a0f] rounded-full animate-spin" />
                    Changing...
                  </span>
                ) : (
                  "Change Password"
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
