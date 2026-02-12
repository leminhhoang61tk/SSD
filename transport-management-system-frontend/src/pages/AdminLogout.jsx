import { useEffect } from "react";
import { message } from "antd";

const AdminLogout = () => {
  useEffect(() => {
    // Clear all user sessions
    sessionStorage.removeItem("active-admin");
    sessionStorage.removeItem("admin-jwtToken");
    sessionStorage.removeItem("active-transporter");
    sessionStorage.removeItem("transporter-jwtToken");
    sessionStorage.removeItem("active-user");
    sessionStorage.removeItem("user-jwtToken");

    message.success("Logged out successfully");

    setTimeout(() => {
      window.location.href = "/login";
    }, 1000);
  }, []);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh'
    }}>
      <h2>Logging out...</h2>
    </div>
  );
};

export default AdminLogout;
