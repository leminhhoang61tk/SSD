import { useState } from "react";
import { useNavigate, Link } from "react-router-dom"; // Thêm Link vào import
import {
  Form,
  Input,
  Button,
  Card,
  Typography,
  message
} from "antd";
import {
  UserOutlined,
  LockOutlined
} from "@ant-design/icons";

const { Title } = Typography;

const UserLoginForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/user/login", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const res = await response.json();

      if (res.success) {
        if (res.jwtToken !== null) {
          if (res.user.role === "Admin") {
            sessionStorage.setItem("active-admin", JSON.stringify(res.user));
            sessionStorage.setItem("admin-jwtToken", res.jwtToken);
          } else if (res.user.role === "Transporter") {
            sessionStorage.setItem("active-transporter", JSON.stringify(res.user));
            sessionStorage.setItem("transporter-jwtToken", res.jwtToken);
          } else if (res.user.role === "User") {
            sessionStorage.setItem("active-user", JSON.stringify(res.user));
            sessionStorage.setItem("user-jwtToken", res.jwtToken);
          }

          message.success(res.responseMessage);
          setTimeout(() => {
            window.location.href = "/home";
          }, 1000);
        } else {
          message.error(res.responseMessage);
        }
      } else {
        message.error(res.responseMessage);
      }
    } catch (error) {
      console.error(error);
      message.error("It seems server is down");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px'
    }}>
      <Card
        style={{
          width: 400,
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
          borderRadius: '8px'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={3}>User Login</Title>
        </div>

        <Form
          name="login_form"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="emailId"
            label="Email"
            rules={[
              { required: true, message: 'Please input your email!' },
              { type: 'email', message: 'Please enter a valid email!' }
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Email"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Password"
              autoComplete="on"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 16, textAlign: 'center' }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              style={{ width: '100%' }}
            >
              Login
            </Button>
          </Form.Item>

          {/* Thêm navigation links */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: 8 }}>
              Don't have an account? <Link to="/register">Register here</Link>
            </div>
            <div>
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default UserLoginForm;
