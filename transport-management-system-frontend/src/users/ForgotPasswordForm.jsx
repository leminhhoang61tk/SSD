import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Form,
    Input,
    Button,
    Card,
    Typography,
    message,
    Steps
} from "antd";
import {
    MailOutlined,
    LockOutlined,
    SafetyOutlined
} from "@ant-design/icons";

const { Title, Text } = Typography;
const { Step } = Steps;

const ForgotPasswordForm = () => {
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [email, setEmail] = useState('');

    const onFinishEmail = async (values) => {
        setLoading(true);

        try {
            const response = await fetch("http://localhost:8080/api/user/forgot-password", {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ emailId: values.emailId }),
            });

            const res = await response.json();

            if (res.success) {
                setEmail(values.emailId);
                setCurrentStep(1);
                message.success("Reset code sent to your email!");
            } else {
                message.error(res.responseMessage || "Email not found!");
            }
        } catch (error) {
            console.error(error);
            message.error("Server connection error. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const onFinishReset = async (values) => {
        setLoading(true);

        try {
            const response = await fetch("http://localhost:8080/api/user/reset-password", {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    emailId: email,
                    resetCode: values.resetCode,
                    newPassword: values.newPassword
                }),
            });

            const res = await response.json();

            if (res.success) {
                message.success("Password reset successful!");
                setTimeout(() => {
                    window.location.href = "/login";
                }, 1500);
            } else {
                message.error(res.responseMessage || "Invalid reset code!");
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
                    <Title level={3}>Reset Password</Title>
                </div>

                <Steps current={currentStep} style={{ marginBottom: 24 }}>
                    <Step title="Email" icon={<MailOutlined />} />
                    <Step title="Reset" icon={<SafetyOutlined />} />
                </Steps>

                {currentStep === 0 && (
                    <Form
                        name="forgot_password_form"
                        onFinish={onFinishEmail}
                        layout="vertical"
                        size="large"
                    >
                        <div style={{ marginBottom: 16, textAlign: 'center' }}>
                            <Text type="secondary">
                                Enter your email address and we'll send you a reset code
                            </Text>
                        </div>

                        <Form.Item
                            name="emailId"
                            label="Email Address"
                            rules={[
                                { required: true, message: 'Please input your email!' },
                                { type: 'email', message: 'Please enter a valid email!' }
                            ]}
                        >
                            <Input
                                prefix={<MailOutlined />}
                                placeholder="Enter your email address"
                            />
                        </Form.Item>

                        <Form.Item style={{ marginBottom: 16, textAlign: 'center' }}>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                style={{ width: '100%' }}
                            >
                                Send Reset Code
                            </Button>
                        </Form.Item>

                        <div style={{ textAlign: 'center' }}>
                            Remember your password? <Link to="/login">Back to Login</Link>
                        </div>
                    </Form>
                )}

                {currentStep === 1 && (
                    <Form
                        name="reset_password_form"
                        onFinish={onFinishReset}
                        layout="vertical"
                        size="large"
                    >
                        <div style={{ marginBottom: 16, textAlign: 'center' }}>
                            <Text type="secondary">
                                Enter the reset code sent to {email} and your new password
                            </Text>
                        </div>

                        <Form.Item
                            name="resetCode"
                            label="Reset Code"
                            rules={[
                                { required: true, message: 'Please input the reset code!' },
                                { len: 6, message: 'Reset code must be 6 characters!' }
                            ]}
                        >
                            <Input
                                prefix={<SafetyOutlined />}
                                placeholder="Enter 6-digit reset code"
                                maxLength={6}
                            />
                        </Form.Item>

                        <Form.Item
                            name="newPassword"
                            label="New Password"
                            rules={[
                                { required: true, message: 'Please input your new password!' },
                                { min: 6, message: 'Password must be at least 6 characters!' }
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined />}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                            />
                        </Form.Item>

                        <Form.Item
                            name="confirmPassword"
                            label="Confirm New Password"
                            dependencies={['newPassword']}
                            rules={[
                                { required: true, message: 'Please confirm your new password!' },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value || getFieldValue('newPassword') === value) {
                                            return Promise.resolve();
                                        }
                                        return Promise.reject(new Error('Passwords do not match!'));
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined />}
                                placeholder="Confirm new password"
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
                                Reset Password
                            </Button>
                        </Form.Item>

                        <div style={{ textAlign: 'center' }}>
                            <Button
                                type="link"
                                onClick={() => setCurrentStep(0)}
                                style={{ padding: 0 }}
                            >
                                Back to Email Step
                            </Button>
                        </div>
                    </Form>
                )}
            </Card>
        </div>
    );
};

export default ForgotPasswordForm;
