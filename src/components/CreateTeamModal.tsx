import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useCreateTeamMutation } from "../api/userTeamApi";
import type { User } from "../api/userTeamApi";
import { getErrorMessage } from "../utils/apiErrorHandler";

interface Props {
  managers: User[];
  onClose: () => void;
}

export default function CreateTeamModal({ managers, onClose }: Props) {
  const [createTeam] = useCreateTeamMutation();

  const formik = useFormik({
    initialValues: { name: "", description: "", managerId: "" },
    validationSchema: Yup.object({
      name: Yup.string().required("Team name is required"),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        await createTeam({
          name: values.name,
          description: values.description || undefined,
          managerId: values.managerId || undefined,
        }).unwrap();
        toast.success("Team created!");
        resetForm();
        onClose();
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Failed to create team"));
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
            Create Team
          </h2>
          <button
            onClick={onClose}
            className="text-[#5a5a7a] hover:text-white text-xl"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={formik.handleSubmit}
          className="p-6 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Team Name
            </label>
            <input
              name="name"
              type="text"
              placeholder="e.g. Frontend Support"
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

          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Description
            </label>
            <input
              name="description"
              type="text"
              placeholder="Optional description"
              value={formik.values.description}
              onChange={formik.handleChange}
              className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Assign Manager
            </label>
            <select
              name="managerId"
              value={formik.values.managerId}
              onChange={formik.handleChange}
              className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all"
            >
              <option value="">Select manager (optional)</option>
              {managers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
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
              Create Team
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
