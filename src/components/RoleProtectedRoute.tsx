import { Navigate } from "react-router-dom";
import { useRBAC } from "../hooks/useRBAC";

type Role = "CUSTOMER" | "AGENT" | "MANAGER" | "ADMIN";

interface Props {
  children: React.ReactNode;
  roles: Role[];
}

/**
 * Route-level guard. Redirects to /unauthorized if role doesn't match.
 *
 * Usage in App.tsx:
 *   <Route path="/admin/users" element={
 *     <ProtectedRoute>
 *       <RoleProtectedRoute roles={['ADMIN']}>
 *         <UsersPage />
 *       </RoleProtectedRoute>
 *     </ProtectedRoute>
 *   } />
 */
export default function RoleProtectedRoute({ children, roles }: Props) {
  const { role } = useRBAC();

  if (!role || !roles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
