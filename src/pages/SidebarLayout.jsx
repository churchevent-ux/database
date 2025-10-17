import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaUserFriends,
  FaChartPie,
  FaMoneyBill,
  FaCog,
  FaBell,
  FaUserGraduate,
  FaChild,
  FaUsers,
  FaSignOutAlt,
  FaCalendarCheck,
  FaPlay,
  FaIdCard,
  FaClipboardList
} from "react-icons/fa";
import Logo from "../images/church logo2.png";

const SidebarLayout = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(true);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Logout function → redirect to home page
  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/");
  };

  const menuItems = [
    { name: "Dashboard", path: "dashboard", icon: <FaChartPie /> },
    { name: "All Students", path: "students", icon: <FaUserGraduate /> },
    // { name: "Registered", path: "registered", icon: <FaUsers /> },
    { name: "Payments", path: "payments", icon: <FaMoneyBill /> },
    { name: "Attendance", path: "attendance", icon: <FaCalendarCheck /> },
    { name: "Notification", path: "notification", icon: <FaBell /> },
    { name: "Kids", path: "kids", icon: <FaChild /> },
    { name: "Teen", path: "teen", icon: <FaUserFriends /> },
    { name: "Settings", path: "settings", icon: <FaCog /> },
    { name: "Break", path: "break", icon: <FaPlay /> },
    { name: "Volunteers", path: "volunteers", icon: <FaUsers /> },
      { name: "ID Cards", path: "idcards", icon: <FaIdCard /> },
    { name: "Volunteer Counter Selection", path: "volunteerselection", icon:  <FaClipboardList />  },


  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f4f6fa" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: sidebarOpen ? (isMobile ? "260px" : "240px") : "0",
          background: "#0f172a",
          color: "#fff",
          position: "fixed",
          top: 0,
          left: 0,
          height: "100%",
          zIndex: 1000,
          overflowY: "auto",
          transition: "width 0.3s ease",
          boxShadow: sidebarOpen ? "2px 0 10px rgba(0,0,0,0.15)" : "none",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            fontSize: "18px",
            fontWeight: 600,
            background: "#1e293b",
          }}
        >
          <span>Charis Malayalam Dubai</span>
          {isMobile && sidebarOpen && (
            <FaTimes size={20} style={{ cursor: "pointer" }} onClick={toggleSidebar} />
          )}
        </div>

        {/* Menu */}
        <nav style={{ marginTop: "15px" }}>
          {menuItems.map((item, index) => {
            const active = location.pathname.includes(item.path);
            return (
              <Link
                key={index}
                to={item.path}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 20px",
                  color: active ? "#60a5fa" : "#e2e8f0",
                  textDecoration: "none",
                  fontWeight: active ? "600" : "500",
                  background: active ? "rgba(255,255,255,0.1)" : "transparent",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = active
                    ? "rgba(255,255,255,0.1)"
                    : "transparent")
                }
                onClick={() => isMobile && setSidebarOpen(false)}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div style={{ position: "absolute", bottom: "20px", width: "100%" }}>
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "12px 20px",
              color: "#f87171",
              textDecoration: "none",
              fontWeight: 600,
              background: "transparent",
              border: "none",
              width: "100%",
              cursor: "pointer",
            }}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isMobile && sidebarOpen && (
        <div
          onClick={toggleSidebar}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.4)",
            zIndex: 500,
          }}
        />
      )}

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          marginLeft: sidebarOpen && !isMobile ? "240px" : "0",
          transition: "margin-left 0.3s ease",
          padding: "20px",
          width: "100%",
        }}
      >
        {/* Topbar */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#fff",
            borderRadius: "10px",
            padding: "12px 20px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            marginBottom: "20px",
          }}
        >
          {isMobile && (
            <FaBars size={22} onClick={toggleSidebar} style={{ cursor: "pointer" }} />
          )}
          <h2 style={{ fontSize: "18px", color: "#0f172a", margin: 0 }}>Dashboard</h2>
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <FaBell color="#64748b" size={20} style={{ cursor: "pointer" }} />
            <div
              style={{
                width: "35px",
                height: "35px",
                borderRadius: "50%",
                background: "#3b82f6",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 600,
              }}
            >
              R
            </div>
          </div>
        </header>

        {/* Nested routes content */}
        <div
          style={{
            background: "#fff",
            padding: "25px",
            borderRadius: "10px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            minHeight: "70vh",
          }}
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default SidebarLayout;
