import { Layout, Menu } from "antd";
import garageImage from "../../assets/images.jpeg";

import {
  CarFront,
  LayoutDashboard,
  CalendarDays,
  Wrench,
  Clock,
  Users,
  History,
  Settings,
  LogOut,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

const { Sider } = Layout;

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Main navigation items
  const menuItems = [
    {
      key: "/dashboard",
      icon: <LayoutDashboard size={21} />,
      label: "Dashboard",
    },
    {
      key: "/bookings",
      icon: <CalendarDays size={21} />,
      label: "Bookings",
    },
    {
      key: "/service-types",
      icon: <Wrench size={21} />,
      label: "Service Types",
    },
    {
      key: "/service-slots",
      icon: <Clock size={21} />,
      label: "Service Slots",
    },
    {
      key: "/service-staff",
      icon: <Users size={21} />,
      label: "Garage Staff",
    },
    {
      key: "/booking-history",
      icon: <History size={21} />,
      label: "Booking History",
    },
  ];

  // Bottom navigation items
  const bottomMenuItems = [
    {
      key: "/settings",
      icon: <Settings size={21} />,
      label: "Settings",
    },
    {
      key: "logout",
      icon: <LogOut size={21} />,
      label: "Logout",
    },
  ];

  // Handle logout
  const handleLogout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");

    try {
      if (refreshToken) {
        await api.post("/auth/logout", {
          refreshToken: refreshToken,
        });
      }
    } catch (error) {
      console.error("Logout API failed:", error);
    } finally {
      // Clear authentication data
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("managerDetails");
      localStorage.removeItem("tokenExpiration");

      // Redirect to login
      navigate("/login", { replace: true });
    }
  };

  // Handle navigation and logout
  const handleMenuClick = ({ key }) => {
    if (key === "logout") {
      handleLogout();
      return;
    }

    navigate(key);
  };

  // Common Tailwind styles for both menus
  const menuClassName = `
    border-none
    !bg-transparent
    [&_.ant-menu-item]:!h-[50px]
    [&_.ant-menu-item]:!leading-[50px]
    [&_.ant-menu-item]:!my-[6px]
    [&_.ant-menu-item]:!rounded-xl
    [&_.ant-menu-item]:!text-[15px]
    [&_.ant-menu-item]:!font-medium
  `;

  return (
    <Sider
      width={260}
      theme="light"
      className="!bg-white border-r border-gray-200"
      style={{
        position: "sticky",
        top: 0,
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <div className="flex flex-col h-full">
        {/* Logo Section */}
        <div className="flex items-center gap-3 px-7 h-24 border-b border-gray-100 shrink-0">
          <div className="flex items-center justify-center text-[#6338D8]">
            <CarFront size={43} strokeWidth={2.5} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">
              Garage
            </h1>

            <p className="text-sm text-gray-600">
              Management System
            </p>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="px-3 pt-7 shrink-0">
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
            className={menuClassName}
          />
        </div>

        {/* Bottom Navigation */}
        <div className="px-3 pt-4 shrink-0">
          <div className="border-t border-gray-200 pt-4">
            <Menu
              mode="inline"
              selectedKeys={
                location.pathname === "/settings" ? ["/settings"] : []
              }
              items={bottomMenuItems}
              onClick={handleMenuClick}
              className={menuClassName}
            />
          </div>
        </div>

        {/* Garage Workshop Image */}
        <div className="relative flex-1 min-h-0 overflow-hidden mt-2">
          <img
            src={garageImage}
            alt="Garage Workshop"
            className="w-full h-full object-cover opacity-70"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-white/20 via-white/20 to-white/50" />

          <div className="absolute inset-0 backdrop-blur-[2px]" />
        </div>
      </div>
    </Sider>
  );
}

export default Sidebar;