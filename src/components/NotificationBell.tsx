import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import {
  useGetUnreadCountQuery,
  useGetUnreadQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from "../api/notificationApi";

const typeIcons: Record<string, string> = {
  TICKET_CREATED: "🎫",
  TICKET_ASSIGNED: "👤",
  TICKET_STATUS_CHANGED: "🔄",
  TICKET_ESCALATED: "🔺",
  TICKET_COMMENT_ADDED: "💬",
  ACCOUNT_STATUS_CHANGED: "🔒",
  ROLE_CHANGED: "⚡",
};

export default function NotificationBell() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: countData } = useGetUnreadCountQuery(undefined, {
    pollingInterval: 30000, // fallback poll every 30s
  });
  const { data: unread = [] } = useGetUnreadQuery(undefined, { skip: !open });
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();

  const unreadCount = countData?.count ?? 0;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleClick = async (notifId: string, ticketId?: string) => {
    await markAsRead(notifId);
    setOpen(false);
    if (ticketId) navigate(`/tickets/${ticketId}`);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell button */}
      <button
        onClick={() => setOpen(!open)}
        className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
      >
        <span className="text-lg">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#c8f04a] text-[#0a0a0f] text-[10px] font-black rounded-full flex items-center justify-center leading-none">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-11 w-80 bg-[#12121f] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
            <p
              className="text-white text-sm font-bold"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 text-[#c8f04a] text-xs font-normal">
                  {unreadCount} unread
                </span>
              )}
            </p>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllAsRead()}
                className="text-[#5a5a7a] hover:text-[#c8f04a] text-xs transition-colors"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto">
            {unread.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-2xl mb-2">🔔</p>
                <p className="text-[#5a5a7a] text-sm">All caught up!</p>
              </div>
            ) : (
              unread.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleClick(n.id, n.ticketId)}
                  className={`w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/3 transition-colors flex gap-3 items-start ${
                    !n.read ? "bg-[#c8f04a]/3" : ""
                  }`}
                >
                  <span className="text-base mt-0.5 shrink-0">
                    {typeIcons[n.type] ?? "📢"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-medium truncate">
                      {n.title}
                    </p>
                    <p className="text-[#8888aa] text-xs mt-0.5 line-clamp-2">
                      {n.message}
                    </p>
                    <p className="text-[#5a5a7a] text-[10px] mt-1">
                      {formatDistanceToNow(new Date(n.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full bg-[#c8f04a] mt-1 shrink-0" />
                  )}
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-white/5 px-4 py-2.5">
            <button
              onClick={() => {
                navigate("/notifications");
                setOpen(false);
              }}
              className="text-[#5a5a7a] hover:text-white text-xs transition-colors"
            >
              View all notifications →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
