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
  const isConnectingRef = useRef(false);

  const cleanup = () => {
    // Cancel any pending reconnect timer
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    isConnectingRef.current = false;
  };

  useEffect(() => {
    // If logged out or no token — disconnect immediately and stop
    if (!isAuthenticated || !token) {
      cleanup();
      return;
    }

    // Capture token at connection time — if it changes (logout/re-login)
    // the effect re-runs and reconnects with the new token
    const currentToken = token;

    const connect = () => {
      // Don't reconnect if already connecting or token changed/gone
      if (isConnectingRef.current) return;
      if (!currentToken) return;

      isConnectingRef.current = true;

      const baseUrl =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
      const es = new EventSource(
        `${baseUrl}/api/sse/subscribe?token=${currentToken}`,
      );
      eventSourceRef.current = es;

      es.onopen = () => {
        isConnectingRef.current = false;
        console.log("[SSE] Connected");
      };

      es.addEventListener("notification", () => {
        dispatch(notificationApi.util.invalidateTags(["Notification"]));
      });

      es.addEventListener("unread_count", (e: MessageEvent) => {
        const count = parseInt(e.data, 10);
        if (!isNaN(count)) {
          dispatch(
            notificationApi.util.updateQueryData(
              "getUnreadCount",
              undefined,
              (draft) => {
                draft.count = count;
              },
            ),
          );
        }
      });

      es.addEventListener("ticket_updated", () => {
        dispatch(ticketApi.util.invalidateTags(["Ticket", "Stats"]));
      });

      es.onerror = (e) => {
        console.warn("[SSE] Connection error", e);
        es.close();
        eventSourceRef.current = null;
        isConnectingRef.current = false;

        // Only reconnect if still authenticated with the SAME token
        // This prevents reconnect after logout
        if (isAuthenticated && currentToken === token) {
          reconnectTimerRef.current = setTimeout(connect, 5000);
        }
      };
    };

    connect();

    // Cleanup when: component unmounts, user logs out, or token changes
    return cleanup;
  }, [isAuthenticated, token, dispatch]);
}
