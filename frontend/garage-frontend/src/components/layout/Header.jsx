import { Layout, Avatar, Dropdown, Badge } from "antd";

import {
  Bell,
  UserRound,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";

const { Header: AntHeader } = Layout;

function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  // Page information based on the current route
  const pageInfo = {
    "/dashboard": {
      title: "Dashboard",
      description: "Overview of your garage performance and activities.",
    },
    "/bookings": {
      title: "Bookings",
      description: "Manage and track all your garage bookings.",
    },
    "/service-types": {
      title: "Service Types",
      description: "Manage the services offered by your garage.",
    },
    "/service-slots": {
      title: "Service Slots",
      description: "Manage available service slots and schedules.",
    },
    "/service-staff": {
      title: "Garage Staff",
      description: "Manage your garage staff members.",
    },
    "/booking-history": {
      title: "Booking History",
      description: "View previously completed and rejected bookings.",
    },
    "/settings": {
      title: "Settings",
      description: "Manage your garage account settings.",
    },
  };

  const currentPage =
    pageInfo[location.pathname] || pageInfo["/dashboard"];

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("managerDetails");
    localStorage.removeItem("tokenExpiration");

    navigate("/login", { replace: true });
  };

  // Profile dropdown items
  const profileItems = [
    {
      key: "profile",
      icon: <UserRound size={16} />,
      label: "My Profile",
    },
    {
      key: "logout",
      icon: <LogOut size={16} />,
      label: "Logout",
    },
  ];

  // Handle dropdown actions
  const handleMenuClick = ({ key }) => {
    if (key === "logout") {
      handleLogout();
    }
  };

  return (
    <AntHeader className="!h-20 !leading-normal !bg-[#F8F7FC] !px-8 flex items-center justify-between border-b border-gray-100">

      {/* Current Page Information */}
      <div className="flex flex-col justify-center">
        <h1 className="text-xl font-semibold text-gray-900">
          {currentPage.title}
        </h1>

        <p className="text-xs text-gray-500 mt-1">
          {currentPage.description}
        </p>
      </div>

      {/* Header Right Section */}
      <div className="flex items-center gap-6">

        {/* Notifications */}
        <Badge dot>
          <Bell
            size={23}
            className="text-gray-800 cursor-pointer"
          />
        </Badge>

        {/* Vertical Divider */}
        <div className="h-10 w-px bg-gray-300" />

        {/* Manager Profile */}
        <Dropdown
          menu={{
            items: profileItems,
            onClick: handleMenuClick,
          }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <div className="flex items-center gap-3 cursor-pointer">

            {/* Profile Avatar */}
            <Avatar
              size={44}
              style={{
                backgroundColor: "#EDE7FF",
                color: "#6338D8",
              }}
              icon={<UserRound size={23} />}
            />

            {/* Manager Details */}
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Garage Manager
              </p>

              <p className="text-xs text-gray-500">
                Garage Manager
              </p>
            </div>

            {/* Dropdown Arrow */}
            <ChevronDown
              size={18}
              className="text-gray-700"
            />
          </div>
        </Dropdown>
      </div>
    </AntHeader>
  );
}

export default Header;