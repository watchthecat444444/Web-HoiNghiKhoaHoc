import { useEffect, useState } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { api } from "@/lib/api";
import { routeForUser } from "@/lib/auth";

export default function RoleRoute({ requireRole, children }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const params = new URLSearchParams(location.search);
    const previewRole = params.get("previewRole") || params.get("preview");
    if (previewRole && ["author", "reviewer", "organizer", "secretary", "admin"].includes(previewRole)) {
      if (mounted) {
        setUser({ roles: [previewRole], role: previewRole, username: `preview-${previewRole}` });
        setLoading(false);
      }
      return () => { mounted = false; };
    }
    (async () => {
      try {
        const data = await api.session();
        if (mounted) setUser(data.user);
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [location.pathname, location.search]);

  if (loading) return null;

  // Dev preview: allow ?previewRole=author|reviewer|organizer|admin to pass guard
  const params = new URLSearchParams(location.search);
  const previewRole = params.get("previewRole") || params.get("preview");
  const previewUser = previewRole && ["author", "reviewer", "organizer", "secretary", "admin"].includes(previewRole)
    ? { roles: [previewRole], role: previewRole, username: `preview-${previewRole}` }
    : null;

  const effectiveUser = user || previewUser;

  if (!effectiveUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const role = (effectiveUser.roles && effectiveUser.roles[0]) || effectiveUser.role || "author";
  const allowed = Array.isArray(requireRole) ? requireRole : [requireRole];
  if (role === "admin" || allowed.includes(role)) return children;

  // Không đủ quyền: điều hướng về trang đúng role
  return <Navigate to={routeForUser(effectiveUser)} replace />;
}
