import { useState } from 'react';

import {
  Button,
  Card,
  Form,
  Input,
  message,
  Typography,
  Alert,
} from 'antd';

import {
  MailOutlined,
  LockOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';

import { Link } from 'react-router-dom';

import api from '../../services/api';

import './Auth.css';

const { Title, Text } = Typography;

interface ForgotPasswordRequest {
  email: string;
}

function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const onFinish = async (values: ForgotPasswordRequest) => {
    try {
      setLoading(true);

      await api.post('/auth/forgot-password', {
        email: values.email,
      });

      setEmailSent(true);

      message.success('Password reset request submitted!');
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        'Unable to process your request. Please try again.';

      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Card className="auth-card" bordered={false}>

        {/* Left visual panel */}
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
              Secure Your Account
            </Title>

            <Text>
              Don't worry! You can easily reset your password
              and get back to managing your vehicle services.
            </Text>
          </div>

          <div className="auth-visual-bottom">
            <div className="visual-feature-icon">
              🔐
            </div>

            <div className="visual-feature-icon">
              🚗
            </div>
          </div>

        </div>

        {/* Right form panel */}
        <div className="auth-form-panel">

          <div className="auth-form-content">

            <div className="mobile-brand">
              <img src="/logo.png" alt="AutoCare Logo" />
              <span>AutoCare</span>
            </div>

            {!emailSent ? (
              <>
                <div className="auth-heading">
                  <Title level={2}>
                    Forgot Password?
                  </Title>

                  <Text>
                    Enter your registered email address.
                    We'll send you a password reset link.
                  </Text>
                </div>

                <Form
                  layout="vertical"
                  onFinish={onFinish}
                  requiredMark={false}
                  size="large"
                >

                  <Form.Item
                    label="Email Address"
                    name="email"
                    rules={[
                      {
                        required: true,
                        message: 'Please enter your email!',
                      },
                      {
                        type: 'email',
                        message: 'Enter a valid email address!',
                      },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined />}
                      placeholder="Enter your registered email"
                      autoComplete="email"
                    />
                  </Form.Item>

                  <Form.Item className="auth-button-item">
                    <Button
                      type="primary"
                      htmlType="submit"
                      block
                      loading={loading}
                      className="auth-submit-button"
                      icon={<LockOutlined />}
                    >
                      Send Reset Link
                    </Button>
                  </Form.Item>

                </Form>
              </>
            ) : (
              <div className="forgot-success">

                <div className="forgot-success-icon">
                  <MailOutlined />
                </div>

                <Title level={2}>
                  Check Your Email
                </Title>

                <Text type="secondary">
                  Your password reset request has been submitted.
                </Text>

                <Alert
                  message="If the email is registered, a password reset link will be sent."
                  type="success"
                  showIcon
                  style={{
                    marginTop: 25,
                    marginBottom: 25,
                    textAlign: 'left',
                  }}
                />

                <Text type="secondary">
                  Please check your inbox and follow the
                  instructions in the email to reset your password.
                </Text>

              </div>
            )}

            {/* Back to login */}
            <div className="auth-divider">
              <span>Remember your password?</span>
            </div>

            <Link to="/login" className="auth-login-link">
              <ArrowLeftOutlined />
              Back to Login
            </Link>

          </div>

        </div>

      </Card>
    </div>
  );
}

export default ForgotPassword;