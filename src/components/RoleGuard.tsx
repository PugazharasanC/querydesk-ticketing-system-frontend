import { useRBAC } from "../hooks/useRBAC";

type Role = "CUSTOMER" | "AGENT" | "MANAGER" | "ADMIN";

interface Props {
  children: React.ReactNode;
  roles?: Role[];
  fallback?: React.ReactNode;
}

/**
 * Wraps UI elements that should only render for specific roles.
 *
 * Usage:
 *   <RoleGuard roles={['ADMIN']}>
 *     <DeleteButton />
 *   </RoleGuard>
 *
 *   <RoleGuard roles={['MANAGER', 'ADMIN']} fallback={<p>No access</p>}>
 *     <AssignPanel />
 *   </RoleGuard>
 */
export default function RoleGuard({ children, roles, fallback = null }: Props) {
  const { role } = useRBAC();

  if (!role) return <>{fallback}</>;
  if (roles && !roles.includes(role)) return <>{fallback}</>;

  return <>{children}</>;
}
