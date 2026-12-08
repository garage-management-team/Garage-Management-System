import { useState } from "react";
import { Input, Button, Form, Alert } from "antd";
import { Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { forgotPassword } from "../../services/authService";

function ForgotPassword() {
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const navigate = useNavigate();

    const handleForgotPassword = async (values) => {
        try {
            setLoading(true);
            setErrorMessage("");
            setSuccessMessage("");

            const response = await forgotPassword(values.email.trim());

            setSuccessMessage(
                typeof response === "string"
                    ? response
                    : "If the email is registered, a password reset link has been sent."
            );

        } catch (error) {
            console.error("Forgot password failed:", error);

            const message =
                error.response?.data?.message ||
                error.response?.data ||
                "Failed to send password reset email. Please try again.";

            setErrorMessage(
                typeof message === "string"
                    ? message
                    : "Failed to send password reset email. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F1F2F6] px-6 py-12">

            <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-10">

                {/* Heading */}
                <div className="text-center mb-9">

                    <div className="flex justify-center mb-5">
                        <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center">
                            <Mail
                                size={30}
                                className="text-[#6257F5]"
                            />
                        </div>
                    </div>

                    <h2 className="text-3xl font-bold text-gray-900">
                        Forgot Password?
                    </h2>

                    <p className="text-gray-500 mt-4 text-base leading-relaxed">
                        Don't worry! Enter your registered email address
                        and we'll send you a link to reset your password.
                    </p>

                </div>

                {/* Success Message */}
                {successMessage && (
                    <Alert
                        message={successMessage}
                        type="success"
                        showIcon
                        className="!mb-6 !rounded-lg"
                    />
                )}

                {/* Error Message */}
                {errorMessage && (
                    <Alert
                        message={errorMessage}
                        type="error"
                        showIcon
                        closable
                        onClose={() => setErrorMessage("")}
                        className="!mb-6 !rounded-lg"
                    />
                )}

                {/* Forgot Password Form */}
                {!successMessage && (
                    <Form
                        layout="vertical"
                        onFinish={handleForgotPassword}
                        onValuesChange={() => setErrorMessage("")}
                        style={{ gap: "24px" }}
                        className="flex flex-col"
                    >

                        {/* Email */}
                        <Form.Item
                            name="email"
                            rules={[
                                {
                                    required: true,
                                    message: "Please enter your email address.",
                                },
                                {
                                    type: "email",
                                    message: "Please enter a valid email address.",
                                },
                            ]}
                            className="!mb-0"
                        >
                            <Input
                                size="large"
                                type="email"
                                autoComplete="email"
                                prefix={
                                    <Mail
                                        size={19}
                                        className="text-gray-400 mr-2"
                                    />
                                }
                                placeholder="Email address"
                                className="!h-16 !px-6 !rounded-full !text-base"
                            />
                        </Form.Item>

                        {/* Submit Button */}
                        <Button
                            type="primary"
                            htmlType="submit"
                            size="large"
                            block
                            loading={loading}
                            disabled={loading}
                            className="!h-14 !rounded-full !bg-[#6257F5] !border-none !text-base !font-semibold"
                        >
                            {loading
                                ? "Sending Reset Link..."
                                : "Send Reset Link"}
                        </Button>

                    </Form>
                )}

                {/* Back to Login */}
                <div className="text-center mt-7">

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="text-sm text-gray-500 underline hover:text-[#6338D8]"
                    >
                        Back to Login
                    </button>

                </div>

            </div>

        </div>
    );
}

export default ForgotPassword;