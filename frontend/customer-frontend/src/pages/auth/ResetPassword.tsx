import { useState } from 'react';

import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  message,
  Alert,
} from 'antd';

import {
  LockOutlined,
  ArrowLeftOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';

import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import api from '../../services/api';

import './Auth.css';

const { Title, Text } = Typography;

interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

interface ResetPasswordFormValues {
  newPassword: string;
  confirmPassword: string;
}

function ResetPassword() {
  const [form] = Form.useForm();

  const [searchParams] = useSearchParams();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState(false);

  const token = searchParams.get('token');

  const handleResetPassword = async (
    values: ResetPasswordFormValues
  ) => {
    if (!token) {
      message.error('Invalid or missing password reset token.');
      return;
    }

    const request: ResetPasswordRequest = {
      token,
      newPassword: values.newPassword,
    };

    try {
      setLoading(true);

      const response = await api.post(
        '/auth/reset-password',
        request
      );

      message.success(
        response.data?.message || 'Password reset successfully!'
      );

      setSuccess(true);

      form.resetFields();

    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        'Unable to reset password. Your reset link may have expired.';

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
            <img src="/logo.png" alt="AutoCare Logo" />

            <div>
              <h2>AutoCare</h2>
              <span>Garage System</span>
            </div>
          </div>

          <div className="auth-visual-content">

            <Title level={2}>
              Protect Your Account
            </Title>

            <Text>
              Create a strong password to keep your account
              and vehicle information safe and secure.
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

            {/* Mobile logo */}
            <div className="mobile-brand">
              <img src="/logo.png" alt="AutoCare Logo" />
              <span>AutoCare</span>
            </div>

            {!token ? (

              <>
                <div className="auth-heading">

                  <Title level={2}>
                    Invalid Reset Link
                  </Title>

                  <Text>
                    Your password reset link is invalid.
                  </Text>

                </div>

                <Alert
                  message="Invalid Reset Link"
                  description="The password reset token is missing. Please request a new password reset email."
                  type="error"
                  showIcon
                />

                <Link
                  to="/forgot-password"
                  className="auth-submit-button reset-action-button"
                >
                  Request New Reset Link
                </Link>
              </>

            ) : success ? (

              <div className="reset-success">

                <div className="reset-success-icon">
                  <SafetyCertificateOutlined />
                </div>

                <div className="auth-heading">

                  <Title level={2}>
                    Password Reset Successful!
                  </Title>

                  <Text>
                    Your password has been updated successfully.
                    You can now log in using your new password.
                  </Text>

                </div>

                <Alert
                  message="Your account is now secured with your new password."
                  type="success"
                  showIcon
                  style={{ marginBottom: 25 }}
                />

                <Button
                  type="primary"
                  block
                  size="large"
                  className="auth-submit-button"
                  onClick={() => navigate('/login')}
                >
                  Go to Login
                </Button>

              </div>

            ) : (

              <>

                <div className="auth-heading">

                  <Title level={2}>
                    Reset Password
                  </Title>

                  <Text>
                    Create a new password for your AutoCare account.
                  </Text>

                </div>

                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleResetPassword}
                  requiredMark={false}
                  size="large"
                >

                  {/* New Password */}
                  <Form.Item
                    label="New Password"
                    name="newPassword"
                    rules={[
                      {
                        required: true,
                        message: 'Please enter your new password.',
                      },
                      {
                        min: 8,
                        message: 'Password must contain at least 8 characters.',
                      },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="Enter your new password"
                      autoComplete="new-password"
                    />
                  </Form.Item>

                  {/* Confirm Password */}
                  <Form.Item
                    label="Confirm Password"
                    name="confirmPassword"
                    dependencies={['newPassword']}
                    rules={[
                      {
                        required: true,
                        message: 'Please confirm your password.',
                      },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (
                            !value ||
                            getFieldValue('newPassword') === value
                          ) {
                            return Promise.resolve();
                          }

                          return Promise.reject(
                            new Error('Passwords do not match.')
                          );
                        },
                      }),
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="Confirm your new password"
                      autoComplete="new-password"
                    />
                  </Form.Item>

                  {/* Reset Button */}
                  <Form.Item className="auth-button-item">

                    <Button
                      type="primary"
                      htmlType="submit"
                      block
                      loading={loading}
                      className="auth-submit-button"
                      icon={<LockOutlined />}
                    >
                      Reset Password
                    </Button>

                  </Form.Item>

                </Form>

              </>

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

export default ResetPassword;