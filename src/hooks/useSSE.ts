import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { notificationApi } from "../api/notificationApi";
import { ticketApi } from "../api/ticketApi";

export function useSSE() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !token) return;
    let active = true;
    const connect = () => {
      const baseUrl =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
      const url = `${baseUrl}/api/sse/subscribe`;

      // EventSource doesn't support custom headers — pass token as query param
      const es = new EventSource(`${url}?token=${token}`);
      eventSourceRef.current = es;

      es.onopen = () => {
        console.log("[SSE] Connected");
      };

      // New notification received
      es.addEventListener("notification", () => {
        // Invalidate notification cache — triggers refetch of bell count
        dispatch(notificationApi.util.invalidateTags(["Notification"]));
      });

      // Unread count pushed from server
      es.addEventListener("unread_count", (e) => {
        const count = parseInt(e.data, 10);
        // Update unread count in cache directly
        dispatch(
          notificationApi.util.updateQueryData(
            "getUnreadCount",
            undefined,
            (draft) => {
              draft.count = count;
            },
          ),
        );
      });

      // Ticket updated — refresh ticket list and detail
      es.addEventListener("ticket_updated", () => {
        dispatch(ticketApi.util.invalidateTags(["Ticket", "Stats"]));
      });

      es.onerror = () => {
        console.warn("[SSE] Connection lost, reconnecting in 5s...");
        es.close();
        eventSourceRef.current = null;
        if (!active) return;
        // Auto-reconnect after 5 seconds
        reconnectTimerRef.current = setTimeout(() => {
          if (active) {
            connect();
          }
        }, 5000);
      };
    };

    connect();

    return () => {
      active = false;
      eventSourceRef.current?.close();
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, [isAuthenticated, token, dispatch]);
}
