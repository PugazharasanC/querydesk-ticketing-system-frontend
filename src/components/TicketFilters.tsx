import type { TicketStatus, TicketPriority } from "../api/ticketApi";
import type { User } from "../api/userTeamApi";

export interface FilterState {
  search: string;
  status: TicketStatus | "";
  priority: TicketPriority | "";
  assignedTo: string;
}

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  agents?: User[];
  showAgentFilter?: boolean;
}

export default function TicketFilters({
  filters,
  onChange,
  agents = [],
  showAgentFilter = false,
}: Props) {
  const update = (key: keyof FilterState, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const hasActiveFilters =
    filters.search || filters.status || filters.priority || filters.assignedTo;

  const clearAll = () =>
    onChange({ search: "", status: "", priority: "", assignedTo: "" });

  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-4">
      {/* Search */}
      <div className="relative flex-1">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5a5a7a] text-sm">
          🔍
        </span>
        <input
          type="text"
          placeholder="Search by title..."
          value={filters.search}
          onChange={(e) => update("search", e.target.value)}
          className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:border-[#c8f04a]/50 transition-all"
        />
      </div>

      {/* Status */}
      <select
        value={filters.status}
        onChange={(e) => update("status", e.target.value)}
        className="bg-[#0a0a0f] border border-white/5 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#c8f04a]/50 transition-all min-w-32.5"
      >
        <option value="">All Status</option>
        <option value="OPEN">Open</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="ESCALATED">Escalated</option>
        <option value="RESOLVED">Resolved</option>
        <option value="CLOSED">Closed</option>
      </select>

      {/* Priority */}
      <select
        value={filters.priority}
        onChange={(e) => update("priority", e.target.value)}
        className="bg-[#0a0a0f] border border-white/5 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#c8f04a]/50 transition-all min-w-32.5"
      >
        <option value="">All Priority</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="CRITICAL">Critical</option>
      </select>

      {/* Agent filter — Manager/Admin only */}
      {showAgentFilter && agents.length > 0 && (
        <select
          value={filters.assignedTo}
          onChange={(e) => update("assignedTo", e.target.value)}
          className="bg-[#0a0a0f] border border-white/5 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#c8f04a]/50 transition-all min-w-35"
        >
          <option value="">All Agents</option>
          <option value="unassigned">Unassigned</option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      )}

      {/* Clear button */}
      {hasActiveFilters && (
        <button
          onClick={clearAll}
          className="border border-white/10 text-[#5a5a7a] hover:text-white hover:border-white/20 px-3 py-2.5 rounded-xl text-sm transition-all whitespace-nowrap"
        >
          ✕ Clear
        </button>
      )}
    </div>
  );
}
