import React, { useState, useEffect } from 'react';
import {
    Card,
    Form,
    Input,
    Button,
    message,
    Space,
    Avatar
} from 'antd';
import {
    UserOutlined,
    MailOutlined,
    PhoneOutlined,
    SaveOutlined,
    ArrowLeftOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const EditProfile = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Get user from session storage
        const admin = JSON.parse(sessionStorage.getItem("active-admin"));
        const transporter = JSON.parse(sessionStorage.getItem("active-transporter"));
        const user = JSON.parse(sessionStorage.getItem("active-user"));
        const currentUser = admin || transporter || user;

        if (currentUser) {
            setUser(currentUser);
            form.setFieldsValue({
                firstName: currentUser.firstName,
                lastName: currentUser.lastName,
                emailId: currentUser.emailId,
                phoneNo: currentUser.phoneNo
            });
        } else {
            message.error('Please login to edit profile');
            navigate('/login');
        }
    }, [form, navigate]);

    const onFinish = async (values) => {
        setLoading(true);

        try {
            const response = await fetch(`http://localhost:8080/api/user/update-profile`, {
                method: "PUT",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userId: user.id,
                    ...values
                }),
            });

            const res = await response.json();

            if (res.success) {
                // Update session storage
                const updatedUser = { ...user, ...values };
                if (user.role === "Admin") {
                    sessionStorage.setItem("active-admin", JSON.stringify(updatedUser));
                } else if (user.role === "Transporter") {
                    sessionStorage.setItem("active-transporter", JSON.stringify(updatedUser));
                }

                message.success("Profile updated successfully");
                navigate('/profile');
            } else {
                message.error(res.responseMessage || "Failed to update profile");
            }
        } catch (error) {
            console.error(error);
            message.error("Server connection error. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return <div>Loading...</div>;
    }

    return (
        <div style={{ padding: '24px' }}>
            <Card
                title={
                    <Space>
                        <Button
                            type="text"
                            icon={<ArrowLeftOutlined />}
                            onClick={() => navigate('/profile')}
                        />
                        Edit Profile
                    </Space>
                }
                style={{ maxWidth: '600px', margin: '0 auto' }}
            >
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <Avatar
                        size={80}
                        icon={<UserOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                    />
                </div>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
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
                            disabled // Email usually shouldn't be editable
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

                    <Form.Item>
                        <Space style={{ width: '100%', justifyContent: 'center' }}>
                            <Button onClick={() => navigate('/profile')}>
                                Cancel
                            </Button>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                icon={<SaveOutlined />}
                            >
                                Save Changes
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default EditProfile;
