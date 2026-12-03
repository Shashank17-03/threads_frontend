import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

// Lets admin pages open only when a valid, unexpired admin login exists.
function RequireAdmin() {
  // Runs once when the admin area opens, so Date.now() is safe here.
  const [isLoggedIn] = useState(() => {
    const token = localStorage.getItem("adminToken");
    const expiresAt = Number(localStorage.getItem("adminExpiresAt"));

    return Boolean(token && expiresAt && Date.now() < expiresAt);
  });

  if (!isLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default RequireAdmin;
