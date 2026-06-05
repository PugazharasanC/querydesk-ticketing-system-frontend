import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGetTicketByIdQuery, useGetCommentsQuery } from "../api/ticketApi";
import { useGetUsersQuery, useGetTeamsQuery } from "../api/userTeamApi";
import { useRBAC } from "../hooks/useRBAC";
import { StatusBadge, PriorityBadge } from "../components/TicketBadges";
import TicketComments from "../components/TicketComments";
import TicketAuditTrail from "../components/TicketAuditTrail";
import TicketSidebar from "../components/TicketSidebar";
import EscalateModal from "../components/EscalateModal";
import SlaBadge from "../components/SlaBadge";
import EscalationTimeline from "../components/EscalationTimeline";

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAgentOrAbove } = useRBAC();

  const { data: ticket, isLoading } = useGetTicketByIdQuery(id!);
  const { data: comments = [] } = useGetCommentsQuery(id!);
  const { data: usersData } = useGetUsersQuery(
    { size: 100 },
    { skip: !isAgentOrAbove },
  );
  const { data: teams = [] } = useGetTeamsQuery(undefined, {
    skip: !isAgentOrAbove,
  });

  const [activeTab, setActiveTab] = useState<"comments" | "audit">("comments");
  const [showEscalate, setShowEscalate] = useState(false);

  const agents =
    usersData?.content.filter(
      (u) => u.role === "AGENT" || u.role === "MANAGER",
    ) ?? [];

  const isOwner = ticket?.createdBy === user?.id;
  const isClosed = ticket?.status === "CLOSED" || ticket?.status === "RESOLVED";
  const isAssignedToMe = ticket?.assignedTo === user?.id;
  const isEscalated = ticket?.status === "ESCALATED";

  if (isLoading)
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <span className="w-8 h-8 border-2 border-white/10 border-t-[#c8f04a] rounded-full animate-spin" />
      </div>
    );

  if (!ticket)
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-[#5a5a7a]">
        Ticket not found
      </div>
    );

  return (
    <div className="min-h-screen bg-[#0a0a0f] font-sans">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');`}</style>

      {/* Top bar */}
      <div className="border-b border-white/5 bg-[#0d0d1a] px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate("/dashboard")}
          className="text-[#5a5a7a] hover:text-white transition-colors text-sm"
        >
          ← Back
        </button>
        <span className="text-white/20">|</span>
        <span className="text-[#5a5a7a] text-sm">
          #{ticket.id.slice(-6).toUpperCase()}
        </span>
        {isClosed && (
          <span className="text-xs bg-white/5 text-[#5a5a7a] border border-white/10 px-2.5 py-1 rounded-full">
            🔒 Locked
          </span>
        )}
        {ticket.slaBreached && !isClosed && (
          <span className="text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-full animate-pulse">
            ⚠️ SLA Breached
          </span>
        )}
        <span className="ml-auto text-xs bg-[#c8f04a]/10 text-[#c8f04a] px-2.5 py-1 rounded-full font-medium">
          {user?.role}
        </span>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Header */}
          <div className="bg-[#12121f] border border-white/5 rounded-2xl p-6">
            <div className="flex flex-wrap gap-2 mb-4">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              {ticket.teamName && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/5 text-[#8888aa] border border-white/10">
                  👥 {ticket.teamName}
                </span>
              )}
              {isOwner && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#c8f04a]/10 text-[#c8f04a] border border-[#c8f04a]/20">
                  Your ticket
                </span>
              )}
              {user?.role === "AGENT" && isAssignedToMe && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  Assigned to you
                </span>
              )}
              {isEscalated && ticket.escalationLevel > 0 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                  🔺 Level {ticket.escalationLevel} Escalation
                </span>
              )}
            </div>

            <h1
              className="text-2xl font-black text-white tracking-tight mb-3"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {ticket.title}
            </h1>
            <p className="text-[#8888aa] text-sm leading-relaxed whitespace-pre-wrap mb-4">
              {ticket.description}
            </p>

            {/* SLA badge inline */}
            {!isClosed && <SlaBadge ticket={ticket} showDeadline />}

            {isClosed && (
              <div className="mt-4 bg-white/3 border border-white/10 rounded-xl px-4 py-3">
                <p className="text-[#5a5a7a] text-sm">
                  🔒 This ticket is{" "}
                  <strong className="text-white">{ticket.status}</strong>.
                  {user?.role !== "ADMIN"
                    ? " No further changes or comments allowed."
                    : " Admins can still modify status."}
                </p>
              </div>
            )}
          </div>

          {/* Escalation timeline — show if escalated */}
          {ticket.escalationHistory && ticket.escalationHistory.length > 0 && (
            <EscalationTimeline ticket={ticket} />
          )}

          {/* Tabs */}
          <div className="bg-[#12121f] border border-white/5 rounded-2xl overflow-hidden">
            <div className="flex border-b border-white/5">
              {(["comments", "audit"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-3.5 text-sm font-medium transition-colors capitalize ${
                    activeTab === tab
                      ? "text-[#c8f04a] border-b-2 border-[#c8f04a]"
                      : "text-[#5a5a7a] hover:text-white"
                  }`}
                >
                  {tab === "comments"
                    ? `Comments (${comments.length})`
                    : "Audit Trail"}
                </button>
              ))}
            </div>
            <div className="p-5">
              {activeTab === "comments" ? (
                <TicketComments
                  ticketId={id!}
                  comments={comments}
                  isClosed={isClosed}
                />
              ) : (
                <TicketAuditTrail entries={ticket.auditTrail} />
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <TicketSidebar
          ticket={ticket}
          agents={agents}
          teams={teams}
          onEscalate={() => setShowEscalate(true)}
        />
      </div>

      {showEscalate && (
        <EscalateModal ticketId={id!} onClose={() => setShowEscalate(false)} />
      )}
    </div>
  );
}
