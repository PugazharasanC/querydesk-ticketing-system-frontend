import { useAppSelector } from "../store/hooks";

type Role = "CUSTOMER" | "AGENT" | "MANAGER" | "ADMIN";

export function useRBAC() {
  const user = useAppSelector((s) => s.auth.user);
  const role = user?.role as Role | undefined;

  return {
    role,
    user,

    isCustomer: role === "CUSTOMER",
    isAgent: role === "AGENT",
    isManager: role === "MANAGER",
    isAdmin: role === "ADMIN",

    isAgentOrAbove: ["AGENT", "MANAGER", "ADMIN"].includes(role ?? ""),
    isManagerOrAbove: ["MANAGER", "ADMIN"].includes(role ?? ""),

    can: {
      createTicket: ["CUSTOMER", "AGENT"].includes(role ?? ""),
      viewAllTickets: ["AGENT", "MANAGER", "ADMIN"].includes(role ?? ""),
      viewOwnTickets: true,
      updateTicketStatus: ["AGENT", "MANAGER", "ADMIN"].includes(role ?? ""),
      assignTicket: ["MANAGER", "ADMIN"].includes(role ?? ""),
      takeTicket: role === "AGENT",
      escalateTicket: ["MANAGER", "ADMIN"].includes(role ?? ""),
      deleteTicket: role === "ADMIN",
      changeTeam: ["AGENT", "MANAGER", "ADMIN"].includes(role ?? ""),
      postInternalNote: ["AGENT", "MANAGER", "ADMIN"].includes(role ?? ""),
      viewInternalNotes: ["AGENT", "MANAGER", "ADMIN"].includes(role ?? ""),
      manageUsers: role === "ADMIN",
      viewUsers: ["MANAGER", "ADMIN"].includes(role ?? ""),
      manageTeams: ["MANAGER", "ADMIN"].includes(role ?? ""),
      viewAnalytics: ["MANAGER", "ADMIN"].includes(role ?? ""),
    },
  };
}
