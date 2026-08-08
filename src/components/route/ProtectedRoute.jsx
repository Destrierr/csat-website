import { Navigate, Outlet } from "react-router-dom";
import useAppStore from "../../data/store/useAppStore";

function ProtectedRoute({ allowedRoles }) {
  const role = useAppStore((state) => state.role);
  const token = sessionStorage.getItem("token");

  if (!token) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;