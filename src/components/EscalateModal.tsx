import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useEscalateTicketMutation } from "../api/ticketApi";
import { getErrorMessage } from "../utils/apiErrorHandler";

interface Props {
  ticketId: string;
  onClose: () => void;
}

export default function EscalateModal({ ticketId, onClose }: Props) {
  const [escalateTicket] = useEscalateTicketMutation();

  const formik = useFormik({
    initialValues: { reason: "" },
    validationSchema: Yup.object({
      reason: Yup.string()
        .min(10, "Reason must be at least 10 characters")
        .required("Required"),
    }),
    onSubmit: async (values) => {
      try {
        await escalateTicket({
          id: ticketId,
          body: { reason: values.reason },
        }).unwrap();
        toast.success("Ticket escalated — customer notified");
        onClose();
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Failed to escalate"));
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
            Escalate Ticket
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
          <div className="bg-red-500/5 border border-red-500/10 rounded-xl px-4 py-3">
            <p className="text-red-400 text-xs">
              The customer will be notified via email that their ticket has been
              escalated.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[#aaaacc] text-xs font-medium uppercase tracking-wide">
              Escalation Reason *
            </label>
            <textarea
              name="reason"
              rows={4}
              placeholder="Describe why this ticket needs escalation (min 10 characters)..."
              value={formik.values.reason}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500/50 transition-all resize-none ${
                formik.touched.reason && formik.errors.reason
                  ? "border-red-500"
                  : "border-white/5"
              }`}
            />
            {formik.touched.reason && formik.errors.reason && (
              <span className="text-red-400 text-xs">
                {formik.errors.reason}
              </span>
            )}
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
              className="flex-1 bg-red-500 text-white font-bold rounded-xl py-3 text-sm hover:bg-red-600 transition-all disabled:opacity-60"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {formik.isSubmitting ? "Escalating..." : "🔺 Confirm Escalation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
