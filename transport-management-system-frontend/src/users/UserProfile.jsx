import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Avatar, Button, Space, message } from 'antd';
import { UserOutlined, EditOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const UserProfile = () => {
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
        } else {
            message.error('Please login to view profile');
            navigate('/login');
        }
    }, [navigate]);

    if (!user) {
        return <div>Loading...</div>;
    }

    return (
        <div style={{ padding: '24px' }}>
            <Card
                title="User Profile"
                extra={
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => navigate('/edit-profile')}
                    >
                        Edit Profile
                    </Button>
                }
                style={{ maxWidth: '800px', margin: '0 auto' }}
            >
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <Avatar
                        size={100}
                        icon={<UserOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                    />
                    <h2 style={{ marginTop: '16px', marginBottom: '8px' }}>
                        {user.firstName} {user.lastName}
                    </h2>
                    <p style={{ color: '#666', fontSize: '16px' }}>{user.role}</p>
                </div>

                <Descriptions bordered column={1} size="middle">
                    <Descriptions.Item
                        label={<Space><UserOutlined />First Name</Space>}
                    >
                        {user.firstName}
                    </Descriptions.Item>

                    <Descriptions.Item
                        label={<Space><UserOutlined />Last Name</Space>}
                    >
                        {user.lastName}
                    </Descriptions.Item>

                    <Descriptions.Item
                        label={<Space><MailOutlined />Email</Space>}
                    >
                        {user.emailId}
                    </Descriptions.Item>

                    <Descriptions.Item
                        label={<Space><PhoneOutlined />Phone Number</Space>}
                    >
                        {user.phoneNo || 'Not provided'}
                    </Descriptions.Item>

                    <Descriptions.Item
                        label="Role"
                    >
                        {user.role}
                    </Descriptions.Item>

                    <Descriptions.Item
                        label="Status"
                    >
                        <span style={{
                            color: user.status === 'Active' ? '#52c41a' : '#ff4d4f',
                            fontWeight: 'bold'
                        }}>
                            {user.status}
                        </span>
                    </Descriptions.Item>
                </Descriptions>
            </Card>
        </div>
    );
};

export default UserProfile;
