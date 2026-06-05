import toast from "react-hot-toast";
import { useRemoveTeamMemberMutation } from "../api/userTeamApi";
import type { Team, User } from "../api/userTeamApi";
import { getErrorMessage } from "../utils/apiErrorHandler";

interface Props {
  team: Team;
  allUsers: User[];
}

export default function TeamMemberList({ team, allUsers }: Props) {
  const [removeMember] = useRemoveTeamMemberMutation();

  const handleRemove = async (userId: string, name: string) => {
    try {
      await removeMember({ teamId: team.id, userId }).unwrap();
      toast.success(`${name} removed from team`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to remove member"));
    }
  };

  if (team.memberIds.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-[#5a5a7a] text-sm">
          No members yet. Add agents above.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {team.memberIds.map((memberId, idx) => {
        const memberName = team.memberNames[idx] ?? "Unknown";
        const isManager = memberId === team.managerId;
        const memberUser = allUsers.find((u) => u.id === memberId);

        return (
          <div
            key={memberId}
            className="flex items-center justify-between bg-[#0a0a0f] rounded-xl px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#c8f04a]/10 rounded-full flex items-center justify-center">
                <span className="text-[#c8f04a] text-xs font-bold">
                  {memberName[0].toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-white text-sm font-medium flex items-center gap-2">
                  {memberName}
                  {isManager && (
                    <span className="text-[10px] bg-yellow-400/10 text-yellow-400 px-1.5 py-0.5 rounded-full">
                      Manager
                    </span>
                  )}
                </p>
                {memberUser && (
                  <p className="text-[#5a5a7a] text-xs">{memberUser.email}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => handleRemove(memberId, memberName)}
              className="text-[#5a5a7a] hover:text-red-400 text-xs transition-colors"
            >
              Remove
            </button>
          </div>
        );
      })}
    </div>
  );
}
