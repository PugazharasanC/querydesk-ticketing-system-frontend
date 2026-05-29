import type { TicketStatus, TicketPriority } from "../api/ticketApi";

const statusStyles: Record<TicketStatus, string> = {
  OPEN: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  IN_PROGRESS: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
  ESCALATED: "bg-red-500/10 text-red-400 border border-red-500/20",
  RESOLVED: "bg-green-500/10 text-green-400 border border-green-500/20",
  CLOSED: "bg-white/5 text-[#5a5a7a] border border-white/5",
};

const statusLabels: Record<TicketStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  ESCALATED: "Escalated",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

const priorityStyles: Record<TicketPriority, string> = {
  LOW: "bg-white/5 text-[#8888aa] border border-white/5",
  MEDIUM: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  HIGH: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
  CRITICAL: "bg-red-500/10 text-red-400 border border-red-500/20",
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityStyles[priority]}`}
    >
      {priority}
    </span>
  );
}
