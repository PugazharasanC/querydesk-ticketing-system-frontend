import { useState } from "react";
import { useGetTeamsQuery, useGetUsersQuery } from "../api/userTeamApi";
import type { Team } from "../api/userTeamApi";
import AppNavbar from "../components/AppNavbar";
import CreateTeamModal from "../components/CreateTeamModal";
import TeamDetail from "../components/TeamDetail";

export default function TeamsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  const { data: teams = [], isLoading } = useGetTeamsQuery();
  const { data: usersData } = useGetUsersQuery({ size: 100 });

  const agents =
    usersData?.content.filter(
      (u) => u.role === "AGENT" || u.role === "MANAGER",
    ) ?? [];

  const managers =
    usersData?.content.filter(
      (u) => u.role === "MANAGER" || u.role === "ADMIN",
    ) ?? [];

  const allUsers = usersData?.content ?? [];

  // Always reflect latest team data from cache
  const selectedTeam = teams.find((t) => t.id === selectedTeamId) ?? null;

  return (
    <div className="min-h-screen bg-[#0a0a0f] font-sans">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');`}</style>
      <AppNavbar activeNav="teams" />

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1
              className="text-3xl font-black text-white tracking-tight"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Team Management
            </h1>
            <p className="text-[#5a5a7a] text-sm mt-1">
              {teams.length} team{teams.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-[#c8f04a] text-[#0a0a0f] font-bold px-4 py-2.5 rounded-xl text-sm hover:bg-[#d4f55e] transition-all"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            + New Team
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Team list */}
          <div className="flex flex-col gap-3">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <span className="w-7 h-7 border-2 border-white/10 border-t-[#c8f04a] rounded-full animate-spin" />
              </div>
            ) : teams.length === 0 ? (
              <div className="bg-[#12121f] border border-white/5 rounded-2xl p-8 text-center">
                <p className="text-3xl mb-2">👥</p>
                <p
                  className="text-white font-bold text-sm mb-1"
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  No teams yet
                </p>
                <p className="text-[#5a5a7a] text-xs">
                  Create your first team above
                </p>
              </div>
            ) : (
              teams.map((team: Team) => (
                <button
                  key={team.id}
                  onClick={() => setSelectedTeamId(team.id)}
                  className={`w-full text-left bg-[#12121f] border rounded-xl p-4 transition-all ${
                    selectedTeamId === team.id
                      ? "border-[#c8f04a]/40 bg-[#c8f04a]/5"
                      : "border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex items-start justify-between mb-1">
                    <p
                      className="text-white text-sm font-bold"
                      style={{ fontFamily: "Syne, sans-serif" }}
                    >
                      {team.name}
                    </p>
                    <span className="text-[#c8f04a] text-xs bg-[#c8f04a]/10 px-2 py-0.5 rounded-full">
                      {team.memberCount} members
                    </span>
                  </div>
                  {team.description && (
                    <p className="text-[#5a5a7a] text-xs mb-1 line-clamp-1">
                      {team.description}
                    </p>
                  )}
                  {team.managerName && (
                    <p className="text-[#8888aa] text-xs">
                      Manager: {team.managerName}
                    </p>
                  )}
                </button>
              ))
            )}
          </div>

          {/* Team detail */}
          <div className="lg:col-span-2">
            {selectedTeam ? (
              <TeamDetail
                team={selectedTeam}
                agents={agents}
                allUsers={allUsers}
                onTeamDeleted={() => setSelectedTeamId(null)}
              />
            ) : (
              <div className="bg-[#12121f] border border-white/5 rounded-2xl p-12 text-center">
                <p className="text-4xl mb-3">👈</p>
                <p
                  className="text-white font-bold"
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  Select a team
                </p>
                <p className="text-[#5a5a7a] text-sm mt-1">
                  Click a team on the left to manage it
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showCreate && (
        <CreateTeamModal
          managers={managers}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  );
}
