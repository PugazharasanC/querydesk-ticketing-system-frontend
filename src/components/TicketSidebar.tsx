import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import {
  useUpdateTicketMutation,
  useAssignTicketMutation,
  useTakeTicketMutation,
} from "../api/ticketApi";
import type { Ticket, TicketStatus } from "../api/ticketApi";
import type { User, Team } from "../api/userTeamApi";
import { useRBAC } from "../hooks/useRBAC";
import RoleGuard from "./RoleGuard";
import { getErrorMessage } from "../utils/apiErrorHandler";

interface Props {
  ticket: Ticket;
  agents: User[];
  teams: Team[];
  onEscalate: () => void;
}

export default function TicketSidebar({
  ticket,
  agents,
  teams,
  onEscalate,
}: Props) {
  const { user, isAgentOrAbove, isManagerOrAbove } = useRBAC();
  const [updateTicket] = useUpdateTicketMutation();
  const [assignTicket] = useAssignTicketMutation();
  const [takeTicket] = useTakeTicketMutation();

  const [assignAgentId, setAssignAgentId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [changingTeam, setChangingTeam] = useState(false);

  const isClosed = ticket.status === "CLOSED" || ticket.status === "RESOLVED";
  const isOwner = ticket.createdBy === user?.id;
  const isAssignedToMe = ticket.assignedTo === user?.id;
  const isUnassigned = !ticket.assignedTo;
  const isEscalated = ticket.status === "ESCALATED";
  const agentCanEdit = user?.role === "AGENT" && isAssignedToMe && !isEscalated;
  const canChangeStatus = isManagerOrAbove || agentCanEdit;
  const canTake = user?.role === "AGENT" && isUnassigned && !isClosed;

  const handleStatusChange = async (status: TicketStatus) => {
    try {
      await updateTicket({ id: ticket.id, body: { status } }).unwrap();
      toast.success("Status updated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    }
  };

  const handleAssign = async () => {
    if (!assignAgentId) return;
    setAssigning(true);
    try {
      await assignTicket({
        id: ticket.id,
        body: { agentId: assignAgentId, note: assignNote || undefined },
      }).unwrap();
      toast.success("Ticket assigned — agent notified");
      setAssignAgentId("");
      setAssignNote("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to assign ticket"));
    } finally {
      setAssigning(false);
    }
  };

  const handleTake = async () => {
    try {
      await takeTicket(ticket.id).unwrap();
      toast.success("Ticket assigned to you!");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to take ticket"));
    }
  };

  const handleTeamChange = async () => {
    if (!selectedTeamId) return;
    setChangingTeam(true);
    try {
      await updateTicket({
        id: ticket.id,
        body: { teamId: selectedTeamId },
      }).unwrap();
      toast.success("Team updated — members notified");
      setSelectedTeamId("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to change team"));
    } finally {
      setChangingTeam(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Details */}
      <div className="bg-[#12121f] border border-white/5 rounded-2xl p-5">
        <h3
          className="text-white text-sm font-bold mb-4"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          Details
        </h3>
        <div className="flex flex-col gap-3">
          {[
            ["Raised by", ticket.createdByName],
            ["Assigned to", ticket.assignedToName || "Unassigned"],
            ["Team", ticket.teamName || "No team"],
            [
              "Created",
              formatDistanceToNow(new Date(ticket.createdAt), {
                addSuffix: true,
              }),
            ],
            [
              "Updated",
              formatDistanceToNow(new Date(ticket.updatedAt), {
                addSuffix: true,
              }),
            ],
            ...(ticket.resolvedAt
              ? [
                  [
                    "Resolved",
                    formatDistanceToNow(new Date(ticket.resolvedAt), {
                      addSuffix: true,
                    }),
                  ],
                ]
              : []),
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between items-center">
              <span className="text-[#5a5a7a] text-xs">{label}</span>
              <span className="text-[#aaaacc] text-xs font-medium">
                {value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Agent self-assign */}
      {canTake && (
        <div className="bg-[#12121f] border border-[#c8f04a]/20 rounded-2xl p-5">
          <h3
            className="text-white text-sm font-bold mb-2"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Available Ticket
          </h3>
          <p className="text-[#5a5a7a] text-xs mb-3">
            This ticket is unassigned. You can take it and start working on it.
          </p>
          <button
            onClick={handleTake}
            className="w-full bg-[#c8f04a] text-[#0a0a0f] font-bold py-2.5 rounded-xl text-sm hover:bg-[#d4f55e] transition-all"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Take this ticket →
          </button>
        </div>
      )}

      {/* Assign — Manager/Admin */}
      <RoleGuard roles={["MANAGER", "ADMIN"]}>
        <div className="bg-[#12121f] border border-white/5 rounded-2xl p-5">
          <h3
            className="text-white text-sm font-bold mb-1"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Assign Ticket
          </h3>
          {ticket.assignedToName && (
            <p className="text-[#5a5a7a] text-xs mb-3">
              Currently:{" "}
              <span className="text-[#aaaacc]">{ticket.assignedToName}</span>
            </p>
          )}
          <div className="flex flex-col gap-2">
            <select
              value={assignAgentId}
              onChange={(e) => setAssignAgentId(e.target.value)}
              disabled={isClosed}
              className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#c8f04a] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <option value="">Select agent...</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.role})
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Note to agent (optional)"
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              disabled={isClosed}
              className="w-full bg-[#0a0a0f] border border-white/5 rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4a4a5a] focus:outline-none focus:border-[#c8f04a] transition-all disabled:opacity-40"
            />
            <button
              onClick={handleAssign}
              disabled={!assignAgentId || isClosed || assigning}
              className="w-full bg-[#c8f04a] text-[#0a0a0f] font-bold py-2.5 rounded-xl text-sm hover:bg-[#d4f55e] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {assigning
                ? "Assigning..."
                : ticket.assignedTo
                  ? "Reassign"
                  : "Assign"}
            </button>
          </div>
        </div>
      </RoleGuard>

      {/* Change Team — Agent/Manager/Admin */}
      {isAgentOrAbove && teams.length > 0 && (
        <div className="bg-[#12121f] border border-white/5 rounded-2xl p-5">
          <h3
            className="text-white text-sm font-bold mb-1"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Change Team
          </h3>
          {ticket.teamName && (
            <p className="text-[#5a5a7a] text-xs mb-3">
              Current: <span className="text-[#aaaacc]">{ticket.teamName}</span>
            </p>
          )}
          <div className="flex gap-2">
            <select
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              disabled={isClosed}
              className="flex-1 bg-[#0a0a0f] border border-white/5 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#c8f04a] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <option value="">Select team...</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleTeamChange}
              disabled={!selectedTeamId || isClosed || changingTeam}
              className="bg-white/5 text-[#aaaacc] hover:bg-white/10 hover:text-white font-medium px-4 py-2.5 rounded-xl text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {changingTeam ? "..." : "Update"}
            </button>
          </div>
        </div>
      )}

      {/* Status update */}
      {canChangeStatus && (
        <div className="bg-[#12121f] border border-white/5 rounded-2xl p-5">
          <h3
            className="text-white text-sm font-bold mb-4"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Update Status
          </h3>
          {isEscalated && user?.role === "AGENT" && (
            <p className="text-[#5a5a7a] text-xs mb-3 bg-red-500/5 border border-red-500/10 rounded-lg px-3 py-2">
              Escalated tickets can only be updated by a Manager or Admin.
            </p>
          )}
          <div className="flex flex-col gap-2">
            {(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const).map(
              (status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={
                    ticket.status === status ||
                    (isClosed && user?.role === "AGENT")
                  }
                  className={`w-full py-2.5 px-4 rounded-xl text-sm text-left transition-all ${
                    ticket.status === status
                      ? "bg-[#c8f04a]/10 text-[#c8f04a] border border-[#c8f04a]/20 cursor-default"
                      : "bg-white/5 text-[#8888aa] hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                  }`}
                >
                  Mark as {status.replace("_", " ")}
                </button>
              ),
            )}
          </div>
        </div>
      )}

      {/* Escalate — Manager/Admin */}
      <RoleGuard roles={["MANAGER", "ADMIN"]}>
        {!isClosed && !isEscalated && (
          <div className="bg-[#12121f] border border-white/5 rounded-2xl p-5">
            <h3
              className="text-white text-sm font-bold mb-2"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Escalation
            </h3>
            <p className="text-[#5a5a7a] text-xs mb-3">
              Escalating notifies the customer and flags ticket as critical.
            </p>
            <button
              onClick={onEscalate}
              className="w-full py-2.5 px-4 rounded-xl text-sm bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all"
            >
              🔺 Escalate Ticket
            </button>
          </div>
        )}
      </RoleGuard>

      {/* Customer self-close */}
      <RoleGuard roles={["CUSTOMER"]}>
        {isOwner && !isClosed && !isEscalated && (
          <div className="bg-[#12121f] border border-white/5 rounded-2xl p-5">
            <h3
              className="text-white text-sm font-bold mb-2"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Close Ticket
            </h3>
            <p className="text-[#5a5a7a] text-xs mb-3">
              Mark as resolved if your issue is fixed.
            </p>
            <button
              onClick={() => handleStatusChange("CLOSED")}
              className="w-full py-2.5 px-4 rounded-xl text-sm bg-white/5 text-[#8888aa] hover:bg-white/10 hover:text-white transition-all"
            >
              Mark as Resolved & Close
            </button>
          </div>
        )}
      </RoleGuard>

      {/* Agent info — not assigned to this ticket */}
      {user?.role === "AGENT" && !isAssignedToMe && !isUnassigned && (
        <div className="bg-[#12121f] border border-white/5 rounded-2xl p-5 text-center">
          <p className="text-[#5a5a7a] text-sm">
            Assigned to{" "}
            <span className="text-[#aaaacc]">{ticket.assignedToName}</span>
          </p>
        </div>
      )}
    </div>
  );
}
