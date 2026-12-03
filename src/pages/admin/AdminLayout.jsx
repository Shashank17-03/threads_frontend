import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import "./AdminLayout.css";

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const adminName = localStorage.getItem("adminName") || "Admin";

  const menuItems = [
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "Products", path: "/admin/products" },
    { label: "Orders", path: "/admin/orders" },
    { label: "Customers", path: "/admin/customers" },
    { label: "Inventory", path: "/admin/inventory" },
  ];

  const currentPage =
    menuItems.find((item) => item.path === location.pathname)?.label ||
    "Dashboard";

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminId");
    localStorage.removeItem("adminName");
    localStorage.removeItem("adminEmail");
    localStorage.removeItem("adminExpiresAt");

    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <h1>THREADS</h1>
          <span>ADMINISTRATION</span>
        </div>

        <div className="admin-menu">
          <p className="admin-menu-label">MENU</p>

          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `admin-menu-item ${isActive ? "active" : ""}`
              }
            >
              <span>{item.label}</span>

              {location.pathname === item.path && (
                <span className="menu-indicator" />
              )}
            </NavLink>
          ))}
        </div>

        <div className="admin-sidebar-bottom">
          <span>THREADS © 2026</span>
          <span>Management Portal</span>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-breadcrumb">
              ADMIN / {currentPage.toUpperCase()}
            </span>
            <h2>{currentPage}</h2>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">
              {adminName.charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-info">
              <strong>{adminName}</strong>
              <span>Administrator</span>
            </div>

            <button onClick={handleLogout} className="admin-logout">
              Logout
            </button>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
