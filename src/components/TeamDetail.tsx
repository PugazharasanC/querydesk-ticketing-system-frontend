import { useState } from "react";
import toast from "react-hot-toast";
import {
  useAddTeamMemberMutation,
  useDeleteTeamMutation,
} from "../api/userTeamApi";
import type { Team, User } from "../api/userTeamApi";
import { useRBAC } from "../hooks/useRBAC";
import TeamMemberList from "./TeamMemberList";
import { getErrorMessage } from "../utils/apiErrorHandler";

interface Props {
  team: Team;
  agents: User[];
  allUsers: User[];
  onTeamDeleted: () => void;
}

export default function TeamDetail({
  team,
  agents,
  allUsers,
  onTeamDeleted,
}: Props) {
  const { isAdmin } = useRBAC();
  const [addMemberUserId, setAddMemberUserId] = useState("");
  const [addMember] = useAddTeamMemberMutation();
  const [deleteTeam] = useDeleteTeamMutation();

  const availableAgents = agents.filter((u) => !team.memberIds.includes(u.id));

  const handleAddMember = async () => {
    if (!addMemberUserId) return;
    try {
      await addMember({ teamId: team.id, userId: addMemberUserId }).unwrap();
      toast.success("Member added");
      setAddMemberUserId("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to add member"));
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete team "${team.name}"? All members will be unassigned.`))
      return;
    try {
      await deleteTeam(team.id).unwrap();
      toast.success("Team deleted");
      onTeamDeleted();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete team"));
    }
  };

  return (
    <div className="bg-[#12121f] border border-white/5 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
        <div>
          <h2
            className="text-white font-black text-xl tracking-tight"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            {team.name}
          </h2>
          {team.description && (
            <p className="text-[#5a5a7a] text-sm mt-0.5">{team.description}</p>
          )}
          {team.managerName && (
            <p className="text-[#8888aa] text-xs mt-1">
              Manager: {team.managerName}
            </p>
          )}
        </div>
        {isAdmin && (
          <button
            onClick={handleDelete}
            className="text-[#5a5a7a] hover:text-red-400 text-xs transition-colors"
          >
            Delete team
          </button>
        )}
      </div>

      {/* Add member */}
      <div className="px-6 pt-5 pb-3">
        <h3
          className="text-white text-sm font-bold mb-3"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          Members ({team.memberCount})
        </h3>
        <div className="flex gap-2 mb-4">
          <select
            value={addMemberUserId}
            onChange={(e) => setAddMemberUserId(e.target.value)}
            className="flex-1 bg-[#0a0a0f] border border-white/5 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#c8f04a] transition-all"
          >
            <option value="">Select agent to add...</option>
            {availableAgents.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
          <button
            onClick={handleAddMember}
            disabled={!addMemberUserId}
            className="bg-[#c8f04a] text-[#0a0a0f] font-bold px-4 py-2.5 rounded-xl text-sm hover:bg-[#d4f55e] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Add
          </button>
        </div>
      </div>

      {/* Member list */}
      <div className="px-6 pb-6">
        <TeamMemberList team={team} allUsers={allUsers} />
      </div>
    </div>
  );
}
