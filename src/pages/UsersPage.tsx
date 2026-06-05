import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import {
  useGetUsersQuery,
  useUpdateUserMutation,
  useToggleUserStatusMutation,
  useDeleteUserMutation,
} from "../api/userTeamApi";
import type { User, Role } from "../api/userTeamApi";
import { useRBAC } from "../hooks/useRBAC";
import AppNavbar from "../components/AppNavbar";
import CreateUserModal from "../components/CreateUserModal";
import { getErrorMessage } from "../utils/apiErrorHandler";

const ROLES: Role[] = ["CUSTOMER", "AGENT", "MANAGER", "ADMIN"];

const roleColors: Record<Role, string> = {
  CUSTOMER: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  AGENT: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
  MANAGER: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
  ADMIN: "bg-[#c8f04a]/10 text-[#c8f04a] border border-[#c8f04a]/20",
};

export default function UsersPage() {
  const { user: currentUser } = useRBAC();
  const [page, setPage] = useState(0);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editRole, setEditRole] = useState<Role>("CUSTOMER");
  const [showCreate, setShowCreate] = useState(false);

  const { data, isLoading } = useGetUsersQuery({ page, size: 15 });
  const [updateUser] = useUpdateUserMutation();
  const [toggleStatus] = useToggleUserStatusMutation();
  const [deleteUser] = useDeleteUserMutation();

  const handleRoleChange = async (userId: string, role: Role) => {
    try {
      await updateUser({ id: userId, body: { role } }).unwrap();
      toast.success("Role updated — email sent");
      setEditingUser(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update role"));
    }
  };

  const handleToggle = async (
    userId: string,
    name: string,
    enabled: boolean,
  ) => {
    try {
      await toggleStatus(userId).unwrap();
      toast.success(`${name} ${enabled ? "disabled" : "enabled"}`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to toggle status"));
    }
  };

  const handleDelete = async (userId: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteUser(userId).unwrap();
      toast.success(`${name} deleted`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete user"));
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] font-sans">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');`}</style>
      <AppNavbar activeNav="users" />

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1
              className="text-3xl font-black text-white tracking-tight"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              User Management
            </h1>
            <p className="text-[#5a5a7a] text-sm mt-1">
              {data?.totalElements ?? 0} total users
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-[#c8f04a] text-[#0a0a0f] font-bold px-4 py-2.5 rounded-xl text-sm hover:bg-[#d4f55e] transition-all"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            + Add User
          </button>
        </div>

        {/* Role stats */}
        {data && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {ROLES.map((role) => (
              <div
                key={role}
                className="bg-[#12121f] border border-white/5 rounded-xl p-4"
              >
                <p
                  className="text-2xl font-black text-white"
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  {data.content.filter((u) => u.role === role).length}
                </p>
                <span
                  className={`inline-flex mt-1 items-center px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[role]}`}
                >
                  {role}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        <div className="bg-[#12121f] border border-white/5 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <p
              className="text-white font-bold text-sm"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              All Users
            </p>
            <p className="text-[#5a5a7a] text-xs">
              Click role badge to edit inline
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <span className="w-8 h-8 border-2 border-white/10 border-t-[#c8f04a] rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["User", "Role", "Status", "Joined", "Actions"].map(
                        (h) => (
                          <th
                            key={h}
                            className="px-6 py-3 text-left text-xs font-medium text-[#5a5a7a] uppercase tracking-wide"
                          >
                            {h}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {data?.content.map((u) => (
                      <tr
                        key={u.id}
                        className="border-b border-white/5 hover:bg-white/2 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-[#c8f04a]/10 rounded-full flex items-center justify-center shrink-0">
                              <span className="text-[#c8f04a] text-xs font-bold">
                                {u.name[0].toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="text-white text-sm font-medium flex items-center gap-2">
                                {u.name}
                                {u.id === currentUser?.id && (
                                  <span className="text-[10px] bg-[#c8f04a]/10 text-[#c8f04a] px-1.5 py-0.5 rounded-full">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="text-[#5a5a7a] text-xs">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {editingUser?.id === u.id ? (
                            <div className="flex items-center gap-2">
                              <select
                                value={editRole}
                                onChange={(e) =>
                                  setEditRole(e.target.value as Role)
                                }
                                className="bg-[#0a0a0f] border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#c8f04a]"
                              >
                                {ROLES.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => handleRoleChange(u.id, editRole)}
                                className="text-[#c8f04a] text-xs hover:underline"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingUser(null)}
                                className="text-[#5a5a7a] text-xs hover:underline"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                if (u.id !== currentUser?.id) {
                                  setEditingUser(u);
                                  setEditRole(u.role);
                                }
                              }}
                              disabled={u.id === currentUser?.id}
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColors[u.role]} ${u.id !== currentUser?.id ? "hover:opacity-70 cursor-pointer" : "cursor-default"}`}
                            >
                              {u.role}
                            </button>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${u.enabled ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${u.enabled ? "bg-green-400" : "bg-red-400"}`}
                            />
                            {u.enabled ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[#5a5a7a] text-xs">
                          {formatDistanceToNow(new Date(u.createdAt), {
                            addSuffix: true,
                          })}
                        </td>
                        <td className="px-6 py-4">
                          {u.id !== currentUser?.id ? (
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() =>
                                  handleToggle(u.id, u.name, u.enabled)
                                }
                                className={`text-xs transition-colors ${u.enabled ? "text-[#5a5a7a] hover:text-yellow-400" : "text-[#5a5a7a] hover:text-green-400"}`}
                              >
                                {u.enabled ? "Disable" : "Enable"}
                              </button>
                              <button
                                onClick={() => handleDelete(u.id, u.name)}
                                className="text-[#5a5a7a] hover:text-red-400 text-xs transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          ) : (
                            <span className="text-[#3a3a5a] text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {data && data.totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
                  <p className="text-[#5a5a7a] text-sm">
                    Page {page + 1} of {data.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      disabled={page === 0}
                      className="border border-white/10 text-[#aaaacc] px-3 py-1.5 rounded-lg text-sm hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      ← Prev
                    </button>
                    <button
                      onClick={() =>
                        setPage((p) => Math.min(data.totalPages - 1, p + 1))
                      }
                      disabled={page >= data.totalPages - 1}
                      className="border border-white/10 text-[#aaaacc] px-3 py-1.5 rounded-lg text-sm hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showCreate && <CreateUserModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
