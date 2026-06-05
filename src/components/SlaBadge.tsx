import { formatDistanceToNow, format } from "date-fns";
import type { Ticket } from "../api/ticketApi";

interface Props {
  ticket: Ticket;
  showDeadline?: boolean;
}

export default function SlaBadge({ ticket, showDeadline = false }: Props) {
  if (!ticket.slaDeadline) return null;

  // Skip closed/resolved — SLA no longer relevant
  if (ticket.status === "CLOSED" || ticket.status === "RESOLVED") return null;

  const remaining = ticket.slaRemainingMinutes ?? 0;
  const isOverdue = remaining < 0;

  const config = {
    ON_TRACK: {
      label: "On Track",
      dot: "bg-green-400",
      badge: "bg-green-500/10 text-green-400 border border-green-500/20",
      icon: "🟢",
    },
    AT_RISK: {
      label: "At Risk",
      dot: "bg-yellow-400",
      badge: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
      icon: "🟡",
    },
    BREACHED: {
      label: "SLA Breached",
      dot: "bg-red-400",
      badge: "bg-red-500/10 text-red-400 border border-red-500/20",
      icon: "🔴",
    },
  };

  const status = ticket.slaStatus ?? "ON_TRACK";
  const { label, badge, dot } = config[status];

  const timeLabel = isOverdue
    ? `${Math.abs(Math.floor(Math.abs(remaining) / 60))}h ${Math.abs(remaining) % 60}m overdue`
    : remaining < 60
      ? `${remaining}m left`
      : `${Math.floor(remaining / 60)}h ${remaining % 60}m left`;

  return (
    <div className="flex flex-col gap-1">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${badge}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
        {label}
      </span>
      <span
        className={`text-xs ${isOverdue ? "text-red-400" : "text-[#5a5a7a]"}`}
      >
        {timeLabel}
      </span>
      {showDeadline && ticket.slaDeadline && (
        <span className="text-[#3a3a5a] text-xs">
          Due: {format(new Date(ticket.slaDeadline), "MMM d, h:mm a")}
        </span>
      )}
    </div>
  );
}
