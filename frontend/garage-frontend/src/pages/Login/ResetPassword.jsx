import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, Form, Input, Button, Typography, message } from "antd";
import { LockOutlined } from "@ant-design/icons";
import api from "../../services/api";

const { Title, Text } = Typography;

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");

    const [loading, setLoading] = useState(false);

    const handleResetPassword = async (values) => {
        if (!token) {
            message.error("Invalid or missing reset token.");
            return;
        }

        setLoading(true);

        try {
            await api.post("/reset-password", {
                token: token,
                password: values.password,
            });

            message.success("Password has been reset successfully.");

            navigate("/login");
        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                error.response?.data ||
                "Failed to reset password. The token may be invalid or expired.";

            message.error(
                typeof errorMessage === "string"
                    ? errorMessage
                    : "Failed to reset password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "#f0f2f5",
                padding: "20px",
            }}
        >
            <Card
                style={{
                    width: 420,
                    maxWidth: "100%",
                    borderRadius: 12,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                }}
            >
                <div style={{ textAlign: "center", marginBottom: 24 }}>
                    <LockOutlined
                        style={{
                            fontSize: 36,
                            color: "#722ed1",
                            marginBottom: 12,
                        }}
                    />

                    <Title level={3}>Reset Password</Title>

                    <Text type="secondary">
                        Enter your new password below.
                    </Text>
                </div>

                {!token ? (
                    <Text type="danger">
                        The password reset token is missing or invalid.
                        Please request a new password reset email.
                    </Text>
                ) : (
                    <Form
                        layout="vertical"
                        onFinish={handleResetPassword}
                    >
                        <Form.Item
                            label="New Password"
                            name="password"
                            rules={[
                                {
                                    required: true,
                                    message: "Please enter your new password.",
                                },
                                {
                                    pattern:
                                        /^(?=.{8,})(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
                                    message:
                                        "Password must contain at least 8 characters, including uppercase, lowercase, number and special character.",
                                },
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined />}
                                placeholder="Enter new password"
                                size="large"
                            />
                        </Form.Item>

                        <Form.Item
                            label="Confirm Password"
                            name="confirmPassword"
                            dependencies={["password"]}
                            rules={[
                                {
                                    required: true,
                                    message: "Please confirm your password.",
                                },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (
                                            !value ||
                                            getFieldValue("password") === value
                                        ) {
                                            return Promise.resolve();
                                        }

                                        return Promise.reject(
                                            new Error(
                                                "The passwords do not match."
                                            )
                                        );
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined />}
                                placeholder="Confirm new password"
                                size="large"
                            />
                        </Form.Item>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                block
                                size="large"
                            >
                                Reset Password
                            </Button>
                        </Form.Item>

                        <div style={{ textAlign: "center" }}>
                            <Button
                                type="link"
                                onClick={() => navigate("/login")}
                            >
                                Back to Login
                            </Button>
                        </div>
                    </Form>
                )}
            </Card>
        </div>
    );
}

export default ResetPassword;
