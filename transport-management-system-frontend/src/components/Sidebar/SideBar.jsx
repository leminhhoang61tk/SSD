import { NavLink } from "react-router-dom";
import {
  FaBars,
  FaHome,
  FaWallet,
  FaSignOutAlt,
  FaUser,
  FaSignInAlt,
  FaUserPlus,
  FaPhoneAlt,
  FaInfoCircle,
  FaTruck,
  FaUserShield,
  FaUserTie,
  FaBriefcase,
  FaTruckLoading,
  FaEye,
  FaTachometerAlt,
  FaWarehouse,
  FaBoxes,
  FaTags,
  FaEdit,
} from "react-icons/fa";
import { MdApartment, MdHome, MdVisibility } from "react-icons/md";
import { BiCog } from "react-icons/bi";
import { useState } from "react";
import {
  Layout,
  Menu,
  Button,
  Avatar,
  Dropdown,
  Typography,
  Space,
} from "antd";
import {
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
} from "@ant-design/icons";

const { Sider } = Layout;
const { Text } = Typography;

const SideBar = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const admin = JSON.parse(sessionStorage.getItem("active-admin"));
  const transporter = JSON.parse(sessionStorage.getItem("active-transporter"));
  const user = JSON.parse(sessionStorage.getItem("active-user")); // Thêm user

  const currentUser = admin || transporter || user;

  // User dropdown menu
  const userMenuItems = [
    {
      key: "profile",
      label: (
        <NavLink to="/profile" style={{ textDecoration: "none" }}>
          <Space>
            <UserOutlined />
            View Profile
          </Space>
        </NavLink>
      ),
    },
    {
      key: "edit-profile",
      label: (
        <NavLink to="/edit-profile" style={{ textDecoration: "none" }}>
          <Space>
            <FaEdit />
            Edit Profile
          </Space>
        </NavLink>
      ),
    },
    {
      key: "settings",
      label: (
        <NavLink to="/settings" style={{ textDecoration: "none" }}>
          <Space>
            <SettingOutlined />
            Settings
          </Space>
        </NavLink>
      ),
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      label: (
        <NavLink
          to="/user/admin/logout"
          style={{ textDecoration: "none", color: "#ff4d4f" }}
        >
          <Space>
            <LogoutOutlined />
            Logout
          </Space>
        </NavLink>
      ),
    },
  ];

  // Base routes for all users
  const baseRoutes = [
    {
      key: "home",
      path: "/",
      name: "Home",
      icon: <FaHome />,
    },
    {
      key: "about",
      path: "/about-us",
      name: "About Us",
      icon: <FaInfoCircle />,
    },
    {
      key: "contact",
      path: "/contact-us",
      name: "Contact Us",
      icon: <FaPhoneAlt />,
    },
  ];

  // Admin specific routes (toàn quyền)
  const adminRoutes = [
    {
      key: "dashboard",
      path: "/admin/dashboard",
      name: "Dashboard",
      icon: <FaTachometerAlt />,
    },
    {
      key: "vehicle",
      name: "Vehicle Management",
      icon: <FaTruck />,
      children: [
        {
          key: "add-vehicle",
          path: "/admin/vehicle/add",
          name: "Add Vehicle",
          icon: <FaUserPlus />,
        },
        {
          key: "view-vehicles",
          path: "/admin/vehicle/view",
          name: "View Vehicles",
          icon: <FaEye />,
        },
      ],
    },
    {
      key: "employee",
      name: "Employee Management",
      icon: <FaUserTie />,
      children: [
        {
          key: "add-employee",
          path: "/admin/employee/register",
          name: "Register Employee",
          icon: <FaUserPlus />,
        },
        {
          key: "view-employees",
          path: "/admin/employee/view",
          name: "View Employees",
          icon: <FaEye />,
        },
      ],
    },
    {
      key: "client",
      name: "Client Management",
      icon: <FaBriefcase />,
      children: [
        {
          key: "add-client",
          path: "/admin/client/add",
          name: "Add Client",
          icon: <FaUserPlus />,
        },
        {
          key: "view-clients",
          path: "/admin/client/view",
          name: "View Clients",
          icon: <FaEye />,
        },
      ],
    },
    {
      key: "order",
      name: "Order Management",
      icon: <FaTruckLoading />,
      children: [
        {
          key: "add-order",
          path: "/admin/client/order/booking",
          name: "Create Booking",
          icon: <FaUserPlus />,
        },
        {
          key: "view-orders",
          path: "/admin/client/booking/view",
          name: "View Bookings",
          icon: <FaEye />,
        },
      ],
    },
    {
      key: "warehouse",
      name: "Warehouse Management",
      icon: <FaWarehouse />,
      children: [
        {
          key: "warehouse-list",
          path: "/warehouses",
          name: "Warehouse List",
          icon: <FaWarehouse />,
        },
        {
          key: "product-list",
          path: "/items",
          name: "Product List",
          icon: <FaBoxes />,
        },
        {
          key: "inventory",
          path: "/inventory",
          name: "Inventory Management",
          icon: <FaTags />,
        },
      ],
    },
    {
      key: "user-management",
      name: "User Management",
      icon: <FaUserShield />,
      children: [
        {
          key: "register-transporter",
          path: "/admin/transporter/register",
          name: "Register User",
          icon: <FaUserPlus />,
        },
        {
          key: "view-transporters",
          path: "/admin/transporter/view",
          name: "View All Users",
          icon: <FaEye />,
        },
      ],
    },
  ];

  // User specific routes (chỉ client và order booking)
  const userRoutes = [
    {
      key: "order",
      name: "Order Management",
      icon: <FaTruckLoading />,
      children: [
        {
          key: "add-order",
          path: "/admin/client/order/booking",
          name: "Create Booking",
          icon: <FaUserPlus />,
        },
        {
          key: "view-orders",
          path: "/admin/client/booking/view",
          name: "View Bookings",
          icon: <FaEye />,
        },
      ],
    },
  ];

  // Transporter specific routes (chỉ vehicle)
  const transporterRoutes = [
    {
      key: "vehicle",
      name: "Vehicle Management",
      icon: <FaTruck />,
      children: [
        {
          key: "add-vehicle",
          path: "/admin/vehicle/add",
          name: "Add Vehicle",
          icon: <FaUserPlus />,
        },
        {
          key: "view-vehicles",
          path: "/admin/vehicle/view",
          name: "View Vehicles",
          icon: <FaEye />,
        },
      ],
    },
    {
      key: "user-management",
      name: "User Management",
      icon: <FaUserShield />,
      children: [
        {
          key: "register-transporter",
          path: "/admin/transporter/register",
          name: "Register User",
          icon: <FaUserPlus />,
        },
        {
          key: "view-transporters",
          path: "/admin/transporter/view",
          name: "View All Userss",
          icon: <FaEye />,
        },
      ],
    },
  ];

  // Guest routes
  const guestRoutes = [
    {
      key: "auth",
      name: "Authentication",
      icon: <FaSignInAlt />,
      children: [
        {
          key: "login",
          path: "/login",
          name: "Login",
          icon: <FaSignInAlt />,
        },
        {
          key: "register",
          path: "/register",
          name: "Register",
          icon: <FaUserPlus />,
        },
      ],
    },
  ];

  // Combine routes based on user role
  const allRoutes = [...baseRoutes];

  if (admin) {
    allRoutes.push(...adminRoutes);
  } else if (user) {
    allRoutes.push(...userRoutes);
  } else if (transporter) {
    allRoutes.push(...transporterRoutes);
  } else {
    allRoutes.push(...guestRoutes);
  }

  // Render menu items recursively
  const renderMenuItems = (routes) => {
    return routes.map((route) => {
      if (route.children) {
        return (
          <Menu.SubMenu key={route.key} icon={route.icon} title={route.name}>
            {renderMenuItems(route.children)}
          </Menu.SubMenu>
        );
      }

      return (
        <Menu.Item key={route.key} icon={route.icon}>
          <NavLink to={route.path}>{route.name}</NavLink>
        </Menu.Item>
      );
    });
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={() => setCollapsed(!collapsed)}
        width={250}
        theme="light"
        breakpoint="lg"
        collapsedWidth={80}
        trigger={null}
      >
        {/* Header với Logo và Toggle Button */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px",
            borderBottom: "1px solid #f0f0f0",
            height: "64px",
          }}
        >
          <div
            style={{
              fontWeight: "bold",
              fontSize: "18px",
              color: "#1890ff",
              flex: 1,
            }}
          >
            {collapsed ? "SD" : "SmartShipD"}
          </div>

          <Button
            type="text"
            icon={<FaBars />}
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: "16px",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          />
        </div>

        {/* User Info Section */}
        {currentUser && (
          <div
            style={{
              padding: "16px",
              borderBottom: "1px solid #f0f0f0",
              textAlign: collapsed ? "center" : "left",
            }}
          >
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              trigger={["click"]}
            >
              <div style={{ cursor: "pointer" }}>
                <Space
                  direction={collapsed ? "vertical" : "horizontal"}
                  size="small"
                >
                  <Avatar
                    size={collapsed ? 32 : 40}
                    icon={<UserOutlined />}
                    style={{
                      backgroundColor:
                        currentUser.role === "Admin"
                          ? "#ff4d4f"
                          : currentUser.role === "User"
                          ? "#52c41a"
                          : "#1890ff",
                    }}
                  />
                  {!collapsed && (
                    <div>
                      <Text
                        strong
                        style={{ display: "block", fontSize: "14px" }}
                      >
                        {currentUser.firstName} {currentUser.lastName}
                      </Text>
                      <Text
                        type="secondary"
                        style={{
                          fontSize: "12px",
                          color:
                            currentUser.role === "Admin"
                              ? "#ff4d4f"
                              : currentUser.role === "User"
                              ? "#52c41a"
                              : "#1890ff",
                        }}
                      >
                        {currentUser.role}
                      </Text>
                    </div>
                  )}
                </Space>
              </div>
            </Dropdown>
          </div>
        )}

        <Menu
          mode="inline"
          defaultSelectedKeys={["home"]}
          style={{
            borderRight: 0,
            height: `calc(100vh - ${currentUser ? "128px" : "64px"})`,
            overflow: "auto",
          }}
        >
          {renderMenuItems(allRoutes)}
        </Menu>
      </Sider>

      <Layout>
        <main style={{ padding: "24px" }}>{children}</main>
      </Layout>
    </Layout>
  );
};

export default SideBar;
