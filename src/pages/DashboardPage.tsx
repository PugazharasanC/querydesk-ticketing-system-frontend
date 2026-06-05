import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  useSearchTicketsQuery,
  useGetDashboardStatsQuery,
  useDeleteTicketMutation,
} from "../api/ticketApi";
import { useGetUsersQuery } from "../api/userTeamApi";
import { useRBAC } from "../hooks/useRBAC";
import AppNavbar from "../components/AppNavbar";
import DashboardStats from "../components/DashboardStats";
import TicketTable from "../components/TicketTable";
import TicketFilters from "../components/TicketFilters";
import CreateTicketModal from "../components/CreateTicketModal";
import RoleGuard from "../components/RoleGuard";
import type { FilterState } from "../components/TicketFilters";
import { getErrorMessage } from "../utils/apiErrorHandler";

const EMPTY_FILTERS: FilterState = {
  search: "",
  status: "",
  priority: "",
  assignedTo: "",
};

export default function DashboardPage() {
  const { user, isAdmin, isAgent, isAgentOrAbove, isManagerOrAbove } =
    useRBAC();

  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 400);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    setPage(0);
  }, [filters, debouncedSearch]);

  const { data: ticketsData, isLoading } = useSearchTicketsQuery({
    page,
    size: 10,
    search: debouncedSearch || undefined,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    assignedTo: filters.assignedTo || undefined,
  });

  const { data: stats } = useGetDashboardStatsQuery();
  const { data: usersData } = useGetUsersQuery(
    { size: 100 },
    { skip: !isManagerOrAbove },
  );
  const [deleteTicket] = useDeleteTicketMutation();

  const agents =
    usersData?.content.filter(
      (u) => u.role === "AGENT" || u.role === "MANAGER",
    ) ?? [];

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this ticket?")) return;
    try {
      await deleteTicket(id).unwrap();
      toast.success("Ticket deleted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete ticket"));
    }
  };

  const pageTitle = isAdmin
    ? "Admin Dashboard"
    : isManagerOrAbove
      ? "Manager Dashboard"
      : isAgent
        ? "Agent Dashboard"
        : "My Tickets";

  const statCards = [
    { label: "Total", value: stats?.total ?? 0, color: "text-white" },
    { label: "Open", value: stats?.open ?? 0, color: "text-blue-400" },
    {
      label: "In Progress",
      value: stats?.inProgress ?? 0,
      color: "text-yellow-400",
    },
    { label: "Escalated", value: stats?.escalated ?? 0, color: "text-red-400" },
    { label: "Resolved", value: stats?.resolved ?? 0, color: "text-green-400" },
    { label: "Closed", value: stats?.closed ?? 0, color: "text-[#5a5a7a]" },
  ];

  const hasActiveFilters =
    filters.search || filters.status || filters.priority || filters.assignedTo;

  return (
    <div className="min-h-screen bg-[#0a0a0f] font-sans">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');`}</style>
      <AppNavbar activeNav="dashboard" />

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1
              className="text-3xl font-black text-white tracking-tight"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {pageTitle}
            </h1>
            <p className="text-[#5a5a7a] text-sm mt-1">
              Welcome back, {user?.name}
            </p>
          </div>
          <RoleGuard roles={["CUSTOMER", "AGENT"]}>
            <button
              onClick={() => setShowCreate(true)}
              className="bg-[#c8f04a] text-[#0a0a0f] font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#d4f55e] transition-all"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              + New Ticket
            </button>
          </RoleGuard>
        </div>

        <DashboardStats stats={statCards} />

        {/* Ticket list */}
        <div className="bg-[#12121f] border border-white/5 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <h2
              className="text-white font-bold text-sm"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {isAgentOrAbove ? "All Tickets" : "My Tickets"}
              {hasActiveFilters && (
                <span className="ml-2 text-[#c8f04a] text-xs font-normal">
                  ({ticketsData?.totalElements ?? 0} results)
                </span>
              )}
            </h2>
            {isAgent && (
              <span className="text-[#5a5a7a] text-xs">
                Click <span className="text-[#c8f04a]">Take</span> on unassigned
                tickets to pick them up
              </span>
            )}
            <RoleGuard roles={["MANAGER", "ADMIN"]}>
              <span className="text-[#5a5a7a] text-xs">All teams visible</span>
            </RoleGuard>
          </div>

          {/* Filters */}
          <div className="px-6 pt-4">
            <TicketFilters
              filters={filters}
              onChange={setFilters}
              agents={agents}
              showAgentFilter={isManagerOrAbove}
            />
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <span className="w-8 h-8 border-2 border-white/10 border-t-[#c8f04a] rounded-full animate-spin" />
            </div>
          ) : (
            <TicketTable
              tickets={ticketsData?.content ?? []}
              totalPages={ticketsData?.totalPages ?? 0}
              page={page}
              onPageChange={setPage}
              isAgentOrAbove={isAgentOrAbove}
              isAgent={isAgent}
              isAdmin={isAdmin}
              currentUserId={user?.id}
              onDelete={handleDelete}
            />
          )}
        </div>
      </div>

      {showCreate && <CreateTicketModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
