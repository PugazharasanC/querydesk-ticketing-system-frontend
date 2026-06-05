import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useAppDispatch } from "../store/hooks";
import { userTeamApi } from "../api/userTeamApi";
import type { Role } from "../api/userTeamApi";
import { getErrorMessage } from "../utils/apiErrorHandler";

const ROLES: Role[] = ["CUSTOMER", "AGENT", "MANAGER", "ADMIN"];

interface Props {
  onClose: () => void;
}

export default function CreateUserModal({ onClose }: Props) {
  const dispatch = useAppDispatch();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      role: "CUSTOMER" as Role,
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Name is required"),
      email: Yup.string().email("Invalid email").required("Email is required"),
      // Password is optional — blank means auto-generate
      password: Yup.string().test(
        "min-if-provided",
        "Min 6 characters if provided",
        (val) => !val || val.length >= 6,
      ),
      role: Yup.string().required(),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        const token = localStorage.getItem("token");
        const body: any = {
          name: values.name,
          email: values.email,
          role: values.role,
        };
        // Only include password if provided
        if (values.password && values.password.trim()) {
          body.password = values.password;
        }

        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api/users`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(body),
          },
        );

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to create user");
        }

        toast.success(`User created! Welcome email sent to ${values.email}`);
        resetForm();
        dispatch(userTeamApi.util.invalidateTags(["User"]));
        onClose();
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Failed to create user"));
      }
    },
  });

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-[#12121f] border border-white/5 rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <h2
            className="text-white font-bold text-lg"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Create User
          </h2>
          <button
            onClick={onClose}
            className="text-[#5a5a7a] hover:text-white transition-colors text-xl"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={formik.handleSubmit}
          className="p-6 flex flex-col gap-4"
        >
          {/* Name */}
          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Full Name
            </label>
            <input
              name="name"
              type="text"
              placeholder="John Smith"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all ${
                formik.touched.name && formik.errors.name
                  ? "border-red-500"
                  : "border-white/5"
              }`}
            />
            {formik.touched.name && formik.errors.name && (
              <span className="text-red-400 text-xs">{formik.errors.name}</span>
            )}
          </div>

          {/* Email */}
          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Email Address
            </label>
            <input
              name="email"
              type="email"
              placeholder="john@company.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all ${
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

          {/* Password — truly optional */}
          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Password{" "}
              <span className="text-[#5a5a7a] normal-case font-normal">
                (leave blank to auto-generate)
              </span>
            </label>
            <input
              name="password"
              type="password"
              placeholder="Auto-generated if empty"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all ${
                formik.touched.password && formik.errors.password
                  ? "border-red-500"
                  : "border-white/5"
              }`}
            />
            {formik.touched.password && formik.errors.password && (
              <span className="text-red-400 text-xs">
                {formik.errors.password}
              </span>
            )}
          </div>

          {/* Role */}
          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Role
            </label>
            <select
              name="role"
              value={formik.values.role}
              onChange={formik.handleChange}
              className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Info notice */}
          <div className="bg-[#c8f04a]/5 border border-[#c8f04a]/10 rounded-xl px-4 py-3">
            <p className="text-[#c8f04a] text-xs">
              📧 A welcome email with login credentials will be sent
              automatically. Account is pre-verified — no OTP required for
              admin-created users.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-white/10 text-[#aaaacc] rounded-xl py-3 text-sm hover:border-white/20 hover:text-white transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="flex-1 bg-[#c8f04a] text-[#0a0a0f] font-bold rounded-xl py-3 text-sm hover:bg-[#d4f55e] transition-all disabled:opacity-60"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {formik.isSubmitting ? "Creating..." : "Create & Send Email"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
