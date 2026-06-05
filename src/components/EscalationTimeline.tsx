import { formatDistanceToNow, format } from "date-fns";
import type { Ticket } from "../api/ticketApi";

interface Props {
  ticket: Ticket;
}

export default function EscalationTimeline({ ticket }: Props) {
  if (!ticket.escalationHistory || ticket.escalationHistory.length === 0) {
    return null;
  }

  return (
    <div className="bg-[#12121f] border border-red-500/10 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-base">🔺</span>
        <h3
          className="text-white text-sm font-bold"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          Escalation History
        </h3>
        <span className="ml-auto text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-0.5 rounded-full">
          Level {ticket.escalationLevel}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {ticket.escalationHistory.map((entry, i) => (
          <div key={i} className="flex gap-3 items-start">
            {/* Level indicator */}
            <div className="w-6 h-6 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-red-400 text-[10px] font-bold">
                {entry.level}
              </span>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-white text-xs font-medium">
                  {entry.autoEscalated
                    ? "⚙️ Auto-escalated by System"
                    : `Escalated by ${entry.escalatedByName}`}
                </span>
                {entry.autoEscalated && (
                  <span className="text-[10px] bg-orange-500/10 text-orange-400 border border-orange-500/20 px-1.5 py-0.5 rounded-full">
                    SLA Breach
                  </span>
                )}
              </div>
              <p className="text-[#8888aa] text-xs mt-0.5">{entry.reason}</p>
              <p className="text-[#3a3a5a] text-[11px] mt-1">
                {format(new Date(entry.escalatedAt), "MMM d, yyyy h:mm a")} ·{" "}
                {formatDistanceToNow(new Date(entry.escalatedAt), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {ticket.escalationReason && ticket.escalationHistory.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/5">
          <p className="text-[#5a5a7a] text-xs">
            Current reason:{" "}
            <span className="text-[#aaaacc]">{ticket.escalationReason}</span>
          </p>
        </div>
      )}
    </div>
  );
}
