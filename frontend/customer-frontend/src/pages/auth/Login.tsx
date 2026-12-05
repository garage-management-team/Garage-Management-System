import { Button, Card, Form, Input, message, Typography } from 'antd';

import {
  UserOutlined,
  LockOutlined,
  LoginOutlined,
} from '@ant-design/icons';

import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

import type { CustomerLoginRequest } from '../../types/auth.types';

import './Auth.css';

const { Title, Text } = Typography;

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const onFinish = async (values: CustomerLoginRequest) => {
    try {
      await login(values);

      message.success('Login successful!');

      navigate('/dashboard', { replace: true });
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        'Invalid email or password.';

      message.error(errorMessage);
    }
  };

  return (
    <div className="auth-page">
      <Card className="auth-card login-card" bordered={false}>
        {/* Left illustration panel */}
        <div className="auth-visual-panel">
          <div className="auth-brand">
            <img src="/gms-logo.png" alt="AutoCare Logo" />

            <div>
              <h2>AutoCare</h2>
              <span>Garage System</span>
            </div>
          </div>

          <div className="auth-visual-content">
            <Title level={2}>
              Manage Your Vehicle Services Easily
            </Title>

            <Text>
              Book services, track your bookings, and keep your
              vehicle in top condition.
            </Text>
          </div>

          <div className="auth-visual-bottom">
            <div className="visual-feature-icon">🔧</div>
            <div className="visual-feature-icon">📅</div>
          </div>
        </div>

        {/* Right login form */}
        <div className="auth-form-panel">
          <div className="auth-form-content">
            <div className="mobile-brand">
              <img src="/logo.png" alt="AutoCare Logo" />
              <span>AutoCare</span>
            </div>

            <div className="auth-heading">
              <Title level={2}>Welcome Back 👋</Title>
              <Text>Login to your customer account</Text>
            </div>

            <Form
              layout="vertical"
              onFinish={onFinish}
              requiredMark={false}
              size="large"
            >
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  {
                    required: true,
                    message: 'Please enter your email!',
                  },
                  {
                    type: 'email',
                    message: 'Enter a valid email!',
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="Enter your email"
                  autoComplete="email"
                />
              </Form.Item>

              <Form.Item
                label="Password"
                name="password"
                rules={[
                  {
                    required: true,
                    message: 'Please enter your password!',
                  },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
              </Form.Item>

              <div className="forgot-password-link">
                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <Form.Item className="auth-button-item">
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  className="auth-submit-button"
                  icon={<LoginOutlined />}
                >
                  Login
                </Button>
              </Form.Item>
            </Form>

            <div className="auth-divider">
              <span>Don't have an account?</span>
            </div>

            <Link to="/register" className="auth-outline-button">
              Create an Account
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default Login;