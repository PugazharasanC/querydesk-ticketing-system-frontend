import { formatDistanceToNow } from "date-fns";
import type { AuditEntry } from "../api/ticketApi";

interface Props {
  entries: AuditEntry[];
}

export default function TicketAuditTrail({ entries }: Props) {
  if (entries.length === 0) {
    return (
      <p className="text-[#5a5a7a] text-sm text-center py-6">
        No audit entries
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {[...entries].reverse().map((entry, i) => (
        <div key={i} className="flex gap-3 items-start">
          <div className="w-2 h-2 rounded-full bg-[#c8f04a] mt-1.5 shrink-0" />
          <div>
            <p className="text-white text-sm">{entry.note}</p>
            <p className="text-[#5a5a7a] text-xs mt-0.5">
              {entry.performedByName} ·{" "}
              {formatDistanceToNow(new Date(entry.timestamp), {
                addSuffix: true,
              })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
