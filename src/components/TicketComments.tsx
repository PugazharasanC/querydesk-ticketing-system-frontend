import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import { useAddCommentMutation } from "../api/ticketApi";
import type { Comment } from "../api/ticketApi";
import RoleGuard from "./RoleGuard";
import { getErrorMessage } from "../utils/apiErrorHandler";

interface Props {
  ticketId: string;
  comments: Comment[];
  isClosed: boolean;
}

export default function TicketComments({
  ticketId,
  comments,
  isClosed,
}: Props) {
  const [isInternal, setIsInternal] = useState(false);
  const [addComment, { isLoading }] = useAddCommentMutation();

  const formik = useFormik({
    initialValues: { content: "" },
    validationSchema: Yup.object({
      content: Yup.string().required("Required"),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        await addComment({
          ticketId,
          body: { content: values.content, internalNote: isInternal },
        }).unwrap();
        resetForm();
        setIsInternal(false);
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Failed to post comment"));
      }
    },
  });

  return (
    <div className="flex flex-col gap-4">
      {comments.length === 0 && (
        <p className="text-[#5a5a7a] text-sm text-center py-6">
          No comments yet
        </p>
      )}

      {comments.map((c) => (
        <div
          key={c.id}
          className={`rounded-xl p-4 ${c.internalNote ? "bg-yellow-500/5 border border-yellow-500/10" : "bg-[#0a0a0f]"}`}
        >
          <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-[#c8f04a]/10 rounded-full flex items-center justify-center">
                <span className="text-[#c8f04a] text-xs font-bold">
                  {c.authorName[0]}
                </span>
              </div>
              <span className="text-white text-sm font-medium">
                {c.authorName}
              </span>
              <span className="text-[#5a5a7a] text-xs">{c.authorRole}</span>
              {c.internalNote && (
                <span className="text-yellow-400 text-xs bg-yellow-500/10 px-2 py-0.5 rounded-full">
                  Internal
                </span>
              )}
            </div>
            <span className="text-[#5a5a7a] text-xs">
              {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
            </span>
          </div>
          <p className="text-[#8888aa] text-sm leading-relaxed">{c.content}</p>
        </div>
      ))}

      {isClosed ? (
        <div className="mt-2 bg-white/3 border border-white/5 rounded-xl px-4 py-3 text-center">
          <p className="text-[#5a5a7a] text-sm">
            🔒 Comments are disabled on closed tickets
          </p>
        </div>
      ) : (
        <form
          onSubmit={formik.handleSubmit}
          className="mt-2 flex flex-col gap-3"
        >
          <textarea
            name="content"
            rows={3}
            placeholder={
              isInternal
                ? "Internal note (not visible to customer)..."
                : "Write a comment..."
            }
            value={formik.values.content}
            onChange={formik.handleChange}
            className={`w-full bg-[#0a0a0f] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:ring-2 focus:ring-[#c8f04a]/20 focus:border-[#c8f04a] transition-all resize-none ${
              isInternal ? "border-yellow-500/20" : "border-white/5"
            }`}
          />
          <div className="flex items-center justify-between">
            <RoleGuard roles={["AGENT", "MANAGER", "ADMIN"]}>
              <label className="flex items-center gap-2 cursor-pointer">
                <div
                  onClick={() => setIsInternal(!isInternal)}
                  className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${isInternal ? "bg-yellow-400" : "bg-white/10"}`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${isInternal ? "left-4" : "left-0.5"}`}
                  />
                </div>
                <span className="text-[#8888aa] text-xs">Internal note</span>
              </label>
            </RoleGuard>
            <button
              type="submit"
              disabled={isLoading}
              className="ml-auto bg-[#c8f04a] text-[#0a0a0f] font-bold px-5 py-2 rounded-xl text-sm hover:bg-[#d4f55e] transition-all disabled:opacity-60"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {isLoading ? "Posting..." : "Post"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
