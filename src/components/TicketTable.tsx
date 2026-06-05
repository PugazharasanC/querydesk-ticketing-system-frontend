import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { StatusBadge, PriorityBadge } from "./TicketBadges";
import SlaBadge from "./SlaBadge";
import { useTakeTicketMutation } from "../api/ticketApi";
import type { Ticket } from "../api/ticketApi";
import { getErrorMessage } from "../utils/apiErrorHandler";

interface Props {
  tickets: Ticket[];
  totalPages: number;
  page: number;
  onPageChange: (page: number) => void;
  isAgentOrAbove: boolean;
  isAgent: boolean;
  isAdmin: boolean;
  currentUserId?: string;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

export default function TicketTable({
  tickets,
  totalPages,
  page,
  onPageChange,
  isAgentOrAbove,
  isAgent,
  isAdmin,
  currentUserId,
  onDelete,
}: Props) {
  const navigate = useNavigate();
  const [takeTicket] = useTakeTicketMutation();

  const handleTake = async (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await takeTicket(ticketId).unwrap();
      toast.success("Ticket assigned to you!");
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Failed to take ticket"));
    }
  };

  if (tickets.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-3">🎫</p>
        <p
          className="text-white font-bold mb-1"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          No tickets found
        </p>
        <p className="text-[#5a5a7a] text-sm">
          {isAgentOrAbove
            ? "Try adjusting your filters"
            : "Create your first ticket to get started"}
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              <th className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide">
                Priority
              </th>
              {isAgentOrAbove && (
                <>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide">
                    SLA
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide">
                    Team
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide">
                    Assigned To
                  </th>
                </>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide">
                {isAgentOrAbove ? "Customer" : "Created"}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide"></th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => {
              const isUnassigned = !ticket.assignedTo;
              const isMyTicket = ticket.assignedTo === currentUserId;
              const canTake =
                isAgent &&
                isUnassigned &&
                ticket.status !== "CLOSED" &&
                ticket.status !== "RESOLVED";
              const isSlaBreached =
                ticket.slaBreached &&
                ticket.status !== "CLOSED" &&
                ticket.status !== "RESOLVED";

              return (
                <tr
                  key={ticket.id}
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                  className={`border-b border-white/5 cursor-pointer transition-colors group ${
                    isSlaBreached
                      ? "bg-red-500/3 hover:bg-red-500/5"
                      : "hover:bg-white/2"
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {isSlaBreached && (
                        <span
                          className="text-red-400 text-xs shrink-0"
                          title="SLA Breached"
                        >
                          ⚠️
                        </span>
                      )}
                      <div>
                        <p className="text-white text-sm font-medium group-hover:text-[#c8f04a] transition-colors truncate max-w-[160px]">
                          {ticket.title}
                        </p>
                        <p className="text-[#5a5a7a] text-xs mt-0.5">
                          #{ticket.id.slice(-6).toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-6 py-4">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  {isAgentOrAbove && (
                    <>
                      <td className="px-6 py-4">
                        <SlaBadge ticket={ticket} />
                      </td>
                      <td className="px-6 py-4">
                        {ticket.teamName ? (
                          <span className="text-[#8888aa] text-sm">
                            {ticket.teamName}
                          </span>
                        ) : (
                          <span className="text-[#5a5a7a] text-xs italic">
                            No team
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {ticket.assignedToName ? (
                          <span
                            className={`text-sm ${isMyTicket ? "text-[#c8f04a] font-medium" : "text-[#8888aa]"}`}
                          >
                            {isMyTicket ? "You" : ticket.assignedToName}
                          </span>
                        ) : (
                          <span className="text-[#5a5a7a] text-xs italic">
                            Unassigned
                          </span>
                        )}
                      </td>
                    </>
                  )}
                  <td className="px-6 py-4 text-[#8888aa] text-sm">
                    {isAgentOrAbove
                      ? ticket.createdByName
                      : formatDistanceToNow(new Date(ticket.createdAt), {
                          addSuffix: true,
                        })}
                  </td>
                  <td className="px-6 py-4">
                    <div
                      className="flex items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {canTake && (
                        <button
                          onClick={(e) => handleTake(ticket.id, e)}
                          className="text-xs bg-[#c8f04a]/10 text-[#c8f04a] border border-[#c8f04a]/20 px-2.5 py-1 rounded-lg hover:bg-[#c8f04a]/20 transition-colors whitespace-nowrap"
                        >
                          Take
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          onClick={(e) => onDelete(ticket.id, e)}
                          className="text-[#5a5a7a] hover:text-red-400 text-xs transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <div className="md:hidden flex flex-col divide-y divide-white/5">
        {tickets.map((ticket) => {
          const canTake =
            isAgent &&
            !ticket.assignedTo &&
            ticket.status !== "CLOSED" &&
            ticket.status !== "RESOLVED";

          return (
            <div
              key={ticket.id}
              onClick={() => navigate(`/tickets/${ticket.id}`)}
              className="px-5 py-4 cursor-pointer hover:bg-white/2 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <p className="text-white text-sm font-medium flex-1 mr-3">
                  {ticket.title}
                </p>
                <StatusBadge status={ticket.status} />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <PriorityBadge priority={ticket.priority} />
                {ticket.teamName && (
                  <span className="text-[#5a5a7a] text-xs">
                    · {ticket.teamName}
                  </span>
                )}
                {isAgentOrAbove && <SlaBadge ticket={ticket} />}
                {canTake && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTake(ticket.id, e);
                    }}
                    className="text-xs bg-[#c8f04a]/10 text-[#c8f04a] border border-[#c8f04a]/20 px-2 py-0.5 rounded-lg"
                  >
                    Take
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
          <p className="text-[#5a5a7a] text-sm">
            Page {page + 1} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(Math.max(0, page - 1))}
              disabled={page === 0}
              className="border border-white/10 text-[#aaaacc] px-3 py-1.5 rounded-lg text-sm hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              ← Prev
            </button>
            <button
              onClick={() => onPageChange(Math.min(totalPages - 1, page + 1))}
              disabled={page >= totalPages - 1}
              className="border border-white/10 text-[#aaaacc] px-3 py-1.5 rounded-lg text-sm hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </>
  );
}
