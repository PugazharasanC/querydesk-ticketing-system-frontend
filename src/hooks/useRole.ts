import { useAppSelector } from "../store/hooks";

export function useRole() {
  const user = useAppSelector((state) => state.auth.user);

  return {
    role: user?.role,

    isAdmin: user?.role === "ADMIN",

    isManager: user?.role === "MANAGER",

    isAgent: user?.role === "AGENT",

    isCustomer: user?.role === "CUSTOMER",

    canManageUsers: user?.role === "ADMIN" || user?.role === "MANAGER",

    canHandleTickets:
      user?.role === "ADMIN" ||
      user?.role === "MANAGER" ||
      user?.role === "AGENT",
  };
}
