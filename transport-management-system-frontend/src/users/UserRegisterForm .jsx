import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Form,
    Input,
    Button,
    Card,
    Typography,
    message,
    Select
} from "antd";
import {
    UserOutlined,
    LockOutlined,
    MailOutlined,
    PhoneOutlined
} from "@ant-design/icons";

const { Title } = Typography;
const { Option } = Select;

const UserRegisterForm = () => {
    const [loading, setLoading] = useState(false);

    const onFinish = async (values) => {
        setLoading(true);

        try {
            const response = await fetch("http://localhost:8080/api/user/register", {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(values),
            });

            const res = await response.json();

            if (res.success) {
                message.success(res.responseMessage || "Registration successful!");
                setTimeout(() => {
                    window.location.href = "/login";
                }, 1500);
            } else {
                message.error(res.responseMessage || "Registration failed!");
            }
        } catch (error) {
            console.error(error);
            message.error("Server connection error. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
            minHeight: '100vh'
        }}>
            <Card
                style={{
                    width: 450,
                    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                    borderRadius: '8px'
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <Title level={3}>Create Account</Title>
                </div>

                <Form
                    name="register_form"
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                >
                    <Form.Item
                        name="firstName"
                        label="First Name"
                        rules={[
                            { required: true, message: 'Please input your first name!' },
                            { min: 2, message: 'First name must be at least 2 characters!' }
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="First Name"
                        />
                    </Form.Item>

                    <Form.Item
                        name="lastName"
                        label="Last Name"
                        rules={[
                            { required: true, message: 'Please input your last name!' },
                            { min: 2, message: 'Last name must be at least 2 characters!' }
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Last Name"
                        />
                    </Form.Item>

                    <Form.Item
                        name="emailId"
                        label="Email"
                        rules={[
                            { required: true, message: 'Please input your email!' },
                            { type: 'email', message: 'Please enter a valid email!' }
                        ]}
                    >
                        <Input
                            prefix={<MailOutlined />}
                            placeholder="Email Address"
                        />
                    </Form.Item>

                    <Form.Item
                        name="phoneNo"
                        label="Phone Number"
                        rules={[
                            { required: true, message: 'Please input your phone number!' },
                            { pattern: /^[0-9]{10,15}$/, message: 'Please enter a valid phone number!' }
                        ]}
                    >
                        <Input
                            prefix={<PhoneOutlined />}
                            placeholder="Phone Number"
                        />
                    </Form.Item>

                    <Form.Item
                        name="role"
                        label="Role"
                        rules={[{ required: true, message: 'Please select your role!' }]}
                    >
                        <Select placeholder="Select Role">
                            <Option value="Transporter">Transporter</Option>
                            <Option value="User">User</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="password"
                        label="Password"
                        rules={[
                            { required: true, message: 'Please input your password!' },
                            { min: 6, message: 'Password must be at least 6 characters!' }
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Password"
                            autoComplete="new-password"
                        />
                    </Form.Item>

                    <Form.Item
                        name="confirmPassword"
                        label="Confirm Password"
                        dependencies={['password']}
                        rules={[
                            { required: true, message: 'Please confirm your password!' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('password') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('Passwords do not match!'));
                                },
                            }),
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Confirm Password"
                            autoComplete="new-password"
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 16, textAlign: 'center' }}>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
                            style={{ width: '100%' }}
                        >
                            Register
                        </Button>
                    </Form.Item>

                    <div style={{ textAlign: 'center' }}>
                        Already have an account? <Link to="/login">Login here</Link>
                    </div>
                </Form>
            </Card>
        </div>
    );
};

export default UserRegisterForm;
