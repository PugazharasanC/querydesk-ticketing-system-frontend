import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useRegisterMutation } from "../api/authApi";
import { setCredentials } from "../store/authSlice";
import { useAppDispatch } from "../store/hooks";

const validationSchema = Yup.object({
  name: Yup.string().min(2, "Name too short").required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(6, "Min 6 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
});

const fields = [
  {
    name: "name",
    label: "Full name",
    type: "text",
    placeholder: "John Smith",
    autoComplete: "name",
  },
  {
    name: "email",
    label: "Email address",
    type: "email",
    placeholder: "you@company.com",
    autoComplete: "email",
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "••••••••",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirm password",
    type: "password",
    placeholder: "••••••••",
    autoComplete: "new-password",
  },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  const formik = useFormik({
    initialValues: { name: "", email: "", password: "", confirmPassword: "" },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const result = await register({
          name: values.name,
          email: values.email,
          password: values.password,
          role: "CUSTOMER",
        }).unwrap();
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
        toast.success(`Welcome, ${result.name}! Account created.`);
        navigate("/dashboard");
      } catch (err: any) {
        toast.error(err?.data?.message || "Registration failed. Try again.");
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

        {/* Brand */}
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

        {/* Hero */}
        <div className="z-10">
          <h1
            className="text-6xl font-black text-white leading-[1.05] tracking-[-3px] mb-5"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Your team's
            <br />
            <em className="not-italic text-[#c8f04a]">command center.</em>
          </h1>
          <p className="text-[#8888aa] text-lg font-light leading-relaxed max-w-sm">
            Join thousands of support teams who resolve faster, collaborate
            better, and never miss a ticket.
          </p>
        </div>

        {/* Features */}
        <div className="flex flex-col gap-4 z-10">
          {[
            ["⚡", "Real-time ticket updates"],
            ["🔒", "Role-based access control"],
            ["📊", "Analytics & SLA tracking"],
            ["📧", "Automated notifications"],
          ].map(([icon, text]) => (
            <div key={text} className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#c8f04a]/10 rounded-lg flex items-center justify-center text-base shrink-0">
                {icon}
              </div>
              <span className="text-[#8888aa] text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex flex-1 items-center justify-center px-8 py-12 bg-[#0a0a0f]">
        <div className="w-full max-w-sm animate-[fadeUp_0.6s_ease_forwards]">
          {/* Mobile brand */}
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

          <div className="mb-8">
            <h2
              className="text-4xl font-black text-white tracking-[-1.5px] mb-2"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Create account
            </h2>
            <p className="text-[#5a5a7a] text-sm">
              Get started — it's completely free
            </p>
          </div>

          <form
            onSubmit={formik.handleSubmit}
            className="flex flex-col gap-4 mb-7"
          >
            {fields.map(({ name, label, type, placeholder, autoComplete }) => (
              <div key={name} className="flex flex-col gap-1.5">
                <label className="text-[#aaaacc] text-xs font-medium tracking-wide uppercase">
                  {label}
                </label>
                <input
                  name={name}
                  type={type}
                  placeholder={placeholder}
                  autoComplete={autoComplete}
                  value={(formik.values as any)[name]}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full bg-[#12121f] border rounded-xl px-4 py-3.5 text-white text-sm placeholder-[#4a4a5a] transition-all focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] ${
                    (formik.touched as any)[name] &&
                    (formik.errors as any)[name]
                      ? "border-red-500"
                      : "border-white/5"
                  }`}
                />
                {(formik.touched as any)[name] &&
                  (formik.errors as any)[name] && (
                    <span className="text-red-400 text-xs">
                      {(formik.errors as any)[name]}
                    </span>
                  )}
              </div>
            ))}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-[#c8f04a] text-[#0a0a0f] font-bold py-4 rounded-xl text-sm tracking-tight transition-all hover:bg-[#d4f55e] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#0a0a0f]/30 border-t-[#0a0a0f] rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : (
                "Create account →"
              )}
            </button>
          </form>

          <p className="text-center text-[#5a5a7a] text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-[#c8f04a] font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800;900&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}
