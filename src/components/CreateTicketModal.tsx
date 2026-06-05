import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useCreateTicketMutation } from "../api/ticketApi";
import type { TicketPriority } from "../api/ticketApi";
import { useGetTeamsQuery } from "../api/userTeamApi";
import { getErrorMessage } from "../utils/apiErrorHandler";

interface Props {
  onClose: () => void;
}

const validationSchema = Yup.object({
  title: Yup.string().max(150).required("Title is required"),
  description: Yup.string().max(2000).required("Description is required"),
  priority: Yup.string().required("Priority is required"),
});

export default function CreateTicketModal({ onClose }: Props) {
  const [createTicket, { isLoading }] = useCreateTicketMutation();
  const { data: teams = [] } = useGetTeamsQuery();

  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      priority: "MEDIUM" as TicketPriority,
      teamId: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        await createTicket({
          title: values.title,
          description: values.description,
          priority: values.priority,
          teamId: values.teamId || undefined,
        }).unwrap();
        toast.success("Ticket created successfully!");
        onClose();
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to create ticket"));
      }
    },
  });

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-[#12121f] border border-white/5 rounded-2xl w-full max-w-lg animate-[fadeUp_0.3s_ease_forwards]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <h2
            className="text-lg font-bold text-white tracking-tight"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            New Ticket
          </h2>
          <button
            onClick={onClose}
            className="text-[#5a5a7a] hover:text-white transition-colors text-xl leading-none"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={formik.handleSubmit}
          className="p-6 flex flex-col gap-4"
        >
          {/* Title */}
          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Title
            </label>
            <input
              name="title"
              type="text"
              placeholder="Briefly describe the issue"
              value={formik.values.title}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all ${
                formik.touched.title && formik.errors.title
                  ? "border-red-500"
                  : "border-white/5"
              }`}
            />
            {formik.touched.title && formik.errors.title && (
              <span className="text-red-400 text-xs">
                {formik.errors.title}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Description
            </label>
            <textarea
              name="description"
              rows={4}
              placeholder="Describe the issue in detail..."
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all resize-none ${
                formik.touched.description && formik.errors.description
                  ? "border-red-500"
                  : "border-white/5"
              }`}
            />
            {formik.touched.description && formik.errors.description && (
              <span className="text-red-400 text-xs">
                {formik.errors.description}
              </span>
            )}
          </div>

          {/* Priority + Team row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
                Priority
              </label>
              <select
                name="priority"
                value={formik.values.priority}
                onChange={formik.handleChange}
                className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
                Team{" "}
                <span className="text-[#5a5a7a] normal-case font-normal">
                  (optional)
                </span>
              </label>
              <select
                name="teamId"
                value={formik.values.teamId}
                onChange={formik.handleChange}
                className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all"
              >
                <option value="">No preference</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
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
              disabled={isLoading}
              className="flex-1 bg-[#c8f04a] text-[#0a0a0f] font-bold rounded-xl py-3 text-sm hover:bg-[#d4f55e] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#0a0a0f]/30 border-t-[#0a0a0f] rounded-full animate-spin" />
                  Creating...
                </span>
              ) : (
                "Create Ticket"
              )}
            </button>
          </div>
        </form>
      </div>
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
}
