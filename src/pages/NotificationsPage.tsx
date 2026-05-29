import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import {
  useGetNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from "../api/notificationApi";
import AppNavbar from "../components/AppNavbar";

const typeIcons: Record<string, string> = {
  TICKET_CREATED: "🎫",
  TICKET_ASSIGNED: "👤",
  TICKET_STATUS_CHANGED: "🔄",
  TICKET_ESCALATED: "🔺",
  TICKET_COMMENT_ADDED: "💬",
  ACCOUNT_STATUS_CHANGED: "🔒",
  ROLE_CHANGED: "⚡",
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);

  const { data, isLoading } = useGetNotificationsQuery({ page, size: 20 });
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();

  const handleClick = async (
    notifId: string,
    ticketId?: string,
    read?: boolean,
  ) => {
    if (!read) await markAsRead(notifId);
    if (ticketId) navigate(`/tickets/${ticketId}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] font-sans">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');`}</style>
      <AppNavbar />

      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1
              className="text-3xl font-black text-white tracking-tight"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Notifications
            </h1>
            <p className="text-[#5a5a7a] text-sm mt-1">
              {data?.totalElements ?? 0} total
            </p>
          </div>
          <button
            onClick={() => markAllAsRead()}
            className="border border-white/10 text-[#aaaacc] hover:text-white hover:border-white/20 px-4 py-2 rounded-xl text-sm transition-all"
          >
            Mark all read
          </button>
        </div>

        <div className="bg-[#12121f] border border-white/5 rounded-2xl overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <span className="w-8 h-8 border-2 border-white/10 border-t-[#c8f04a] rounded-full animate-spin" />
            </div>
          ) : data?.content.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">🔔</p>
              <p
                className="text-white font-bold mb-1"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                No notifications yet
              </p>
              <p className="text-[#5a5a7a] text-sm">
                Activity on your tickets will appear here
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-white/5">
                {data?.content.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => handleClick(n.id, n.ticketId, n.read)}
                    className={`w-full text-left px-6 py-4 hover:bg-white/2 transition-colors flex gap-4 items-start ${
                      !n.read ? "bg-[#c8f04a]/3" : ""
                    }`}
                  >
                    <div className="w-9 h-9 bg-[#0a0a0f] rounded-xl flex items-center justify-center shrink-0 text-lg">
                      {typeIcons[n.type] ?? "📢"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium ${n.read ? "text-[#8888aa]" : "text-white"}`}
                      >
                        {n.title}
                      </p>
                      <p className="text-[#5a5a7a] text-xs mt-0.5 line-clamp-2">
                        {n.message}
                      </p>
                      <p className="text-[#3a3a5a] text-[11px] mt-1.5">
                        {formatDistanceToNow(new Date(n.createdAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                    {!n.read && (
                      <div className="w-2 h-2 rounded-full bg-[#c8f04a] mt-2 shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {data && data.totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
                  <p className="text-[#5a5a7a] text-sm">
                    Page {page + 1} of {data.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      disabled={page === 0}
                      className="border border-white/10 text-[#aaaacc] px-3 py-1.5 rounded-lg text-sm hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      ← Prev
                    </button>
                    <button
                      onClick={() =>
                        setPage((p) => Math.min(data.totalPages - 1, p + 1))
                      }
                      disabled={page >= data.totalPages - 1}
                      className="border border-white/10 text-[#aaaacc] px-3 py-1.5 rounded-lg text-sm hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
