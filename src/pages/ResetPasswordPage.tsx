import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";

import {
  useResetPasswordMutation,
  useValidateResetTokenQuery,
} from "../api/authApi";
import { getErrorMessage } from "../utils/apiErrorHandler";

const validationSchema = Yup.object({
  password: Yup.string()
    .min(8, "Minimum 8 characters")
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm your password"),
});

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const token = params.get("token") || "";

  const {
    data,
    isLoading: validating,
    isError,
  } = useValidateResetTokenQuery(token, {
    skip: !token,
  });

  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  useEffect(() => {
    if (!token) {
      toast.error("Invalid reset link");
      navigate("/forgot-password");
    }
  }, [token, navigate]);

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },

    validationSchema,

    onSubmit: async (values) => {
      try {
        await resetPassword({
          token,
          password: values.password,
          confirmPassword: values.confirmPassword,
        }).unwrap();

        toast.success("Password reset successful");

        navigate("/login");
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Failed to reset the password"));
      }
    },
  });

  if (validating) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-white">
        Validating reset link...
      </div>
    );
  }

  if (isError || !data?.valid) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-6">
        <div className="bg-[#12121f] border border-white/5 rounded-2xl p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-white mb-3">
            Invalid or expired link
          </h2>

          <p className="text-[#8888aa] text-sm mb-6">
            This password reset link is invalid or has expired.
          </p>

          <Link
            to="/forgot-password"
            className="inline-block bg-[#c8f04a] text-[#0a0a0f] font-bold px-6 py-3 rounded-xl"
          >
            Request new link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-6">
      <div className="bg-[#12121f] border border-white/5 rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-black text-white mb-2">Reset password</h1>

        <p className="text-[#8888aa] text-sm mb-7">
          Enter your new password below.
        </p>

        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-5">
          <div>
            <input
              type="password"
              name="password"
              placeholder="New password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-white"
            />

            {formik.touched.password && formik.errors.password && (
              <p className="text-red-400 text-xs mt-2">
                {formik.errors.password}
              </p>
            )}
          </div>

          <div>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-white"
            />

            {formik.touched.confirmPassword &&
              formik.errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-2">
                  {formik.errors.confirmPassword}
                </p>
              )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="bg-[#c8f04a] text-[#0a0a0f] font-bold py-4 rounded-xl"
          >
            {isLoading ? "Resetting..." : "Reset password →"}
          </button>
        </form>
      </div>
    </div>
  );
}
