import { useState } from "react";
import { Input, Button, Form, Alert } from "antd";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";

import workshopImage from "../../assets/images.jpeg";
import { loginManager } from "../../services/authService";

function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const navigate = useNavigate();

    const handleLogin = async (values) => {
        try {
            setLoading(true);
            setErrorMessage("");

            // Call backend login API
            const response = await loginManager({
                email: values.email.trim(),
                password: values.password,
            });

            // Store JWT token
            localStorage.setItem("accessToken", response.accessToken);

            // Store manager information
            const managerDetails = {
                managerId: response.managerId,
                fullName: response.fullName,
                email: response.email,
            };

            localStorage.setItem(
                "managerDetails",
                JSON.stringify(managerDetails)
            );

            // Store token expiration time
            localStorage.setItem(
                "tokenExpiration",
                String(Date.now() + response.expiresIn)
            );

            // Redirect to Dashboard
            navigate("/dashboard", { replace: true });

        } catch (error) {
            console.error("Login failed:", error);

            const message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Invalid email or password. Please try again.";

            setErrorMessage(message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-[#F8F7FC]">

            {/* Left Image Section */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">

                <img
                    src={workshopImage}
                    alt="Automotive workshop"
                    className="absolute inset-0 w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-black/60" />

                <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">

                    {/* Branding */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-wide">
                            GARAGE MANAGEMENT
                        </h1>
                    </div>

                    {/* Main Text */}
                    <div className="max-w-xl mx-auto mb-10 text-center">

                        <div className="w-20 h-1.5 bg-[#A990F5] mx-auto mb-8 rounded-full" />

                        <h2 className="text-5xl font-bold leading-tight text-white">
                            Manage Your Garage
                            <span className="block text-[#A990F5] mt-2">
                                Smarter.
                            </span>
                        </h2>

                        <p className="text-gray-100 text-lg mt-7 leading-relaxed max-w-lg mx-auto">
                            Manage bookings, service slots and garage operations
                            efficiently with one centralized management platform.
                        </p>

                    </div>

                    {/* Footer */}
                    <p className="text-gray-300 text-sm">
                        © 2026 Garage Management System
                    </p>

                </div>
            </div>

            {/* Right Login Section */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-8 py-12 bg-[#F1F2F6]">

                <div className="w-full max-w-lg">

                    {/* Heading */}
                    <div className="text-center mb-9">

                        <h2 className="text-4xl font-bold text-gray-900">
                            Log in
                        </h2>

                        <p className="text-gray-500 mt-4 text-base">
                            Welcome back! Please log in to continue.
                        </p>

                    </div>

                    {/* Divider */}
                    <div
                        className="flex items-center gap-4"
                        style={{ marginBottom: "28px" }}
                    >
                        <div className="flex-1 h-px bg-gray-300"></div>
                        <div className="flex-1 h-px bg-gray-300"></div>
                    </div>

                    {/* Login Error */}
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

                    {/* Login Form */}
                    <Form
                        layout="vertical"
                        className="flex flex-col"
                        style={{ gap: "24px" }}
                        onFinish={handleLogin}
                        onValuesChange={() => setErrorMessage("")}
                    >

                        {/* Email */}
                        <Form.Item
                            name="email"
                            rules={[
                                {
                                    required: true,
                                    message: "Please enter your email address",
                                },
                                {
                                    type: "email",
                                    message: "Please enter a valid email address",
                                },
                            ]}
                            className="!mb-0"
                        >
                            <Input
                                size="large"
                                type="email"
                                autoComplete="off"
                                prefix={
                                    <Mail
                                        size={19}
                                        className="text-gray-400 mr-2"
                                    />
                                }
                                placeholder="Email id"
                                className="!h-16 !px-6 !rounded-full !text-base"
                            />
                        </Form.Item>

                        {/* Password */}
                        <Form.Item
                            name="password"
                            rules={[
                                {
                                    required: true,
                                    message: "Please enter your password",
                                },
                            ]}
                            className="!mb-0"
                        >
                            <Input
                                size="large"
                                type={showPassword ? "text" : "password"}
                                autoComplete="off"
                                prefix={
                                    <Lock
                                        size={19}
                                        className="text-gray-400 mr-2"
                                    />
                                }
                                placeholder="Password"
                                className="!h-16 !px-6 !rounded-full !text-base"
                                suffix={
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="text-gray-400 hover:text-purple-600"
                                    >
                                        {showPassword
                                            ? <EyeOff size={19} />
                                            : <Eye size={19} />
                                        }
                                    </button>
                                }
                            />
                        </Form.Item>

                       
                        {/* Forgot Password */}
                        <div>
                            <button
                                type="button"
                                onClick={() => navigate("/forgot-password")}
                                className="text-sm text-gray-500 underline hover:text-[#6338D8]"
                            >
                                Forgot password?
                            </button>
                        </div>

                        {/* Login Button */}
                        <Button
                            type="primary"
                            htmlType="submit"
                            size="large"
                            block
                            loading={loading}
                            disabled={loading}
                            className="!h-14 !rounded-full !bg-[#6257F5] !border-none !text-base !font-semibold"
                        >
                            {loading ? "Logging in..." : "Log in"}
                        </Button>

                    </Form>

                </div>
            </div>

        </div>
    );
}

export default Login;