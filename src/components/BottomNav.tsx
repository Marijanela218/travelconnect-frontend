import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import PanelModal from "./PanelModal";
import SuperAdminPanel from "./SuperAdminPanel";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link text-center px-2 ${isActive ? "text-primary" : "text-secondary"}`;

const BottomNav = () => {
  const { isAuthenticated, user } = useAuth();
  const [saOpen, setSaOpen] = useState(false);

  if (!isAuthenticated) return null;

  const isSuperAdmin =
    !!user?.roles?.some((r: any) => r.name === "super_admin") ||
    user?.user_type === "super_admin";

  return (
    <>
      <nav className="navbar bg-white border-top fixed-bottom">
        <div className="container d-flex justify-content-around">

          <NavLink to="/home" className={linkClass}>
            <i className="bi bi-house fs-4" />
            <div style={{ fontSize: 12 }}>Home</div>
          </NavLink>

          <NavLink to="/trips" className={linkClass}>
            <i className="bi bi-compass fs-4" />
            <div style={{ fontSize: 12 }}>Trips</div>
          </NavLink>

          <NavLink to="/ai" className={linkClass}>
            <i className="bi bi-stars fs-4" />
            <div style={{ fontSize: 12 }}>AI</div>
          </NavLink>

          <NavLink to="/profile" className={linkClass}>
            <i className="bi bi-person fs-4" />
            <div style={{ fontSize: 12 }}>Profile</div>
          </NavLink>

          {/* ✅ SUPER ADMIN ICON */}
          {isSuperAdmin && (
            <button
              type="button"
              className="nav-link text-center px-2 text-danger bg-transparent border-0"
              onClick={() => setSaOpen(true)}
            >
              <i className="bi bi-shield-lock fs-4" />
              <div style={{ fontSize: 12 }}>SuperAdmin</div>
            </button>
          )}
        </div>
      </nav>

      {/* ✅ Modal */}
      <PanelModal
        open={saOpen}
        onClose={() => setSaOpen(false)}
        title="Super Admin Dashboard"
        subtitle="Manage users, roles and delete accounts"
      >
        <SuperAdminPanel />
      </PanelModal>
    </>
  );
};

export default BottomNav;
