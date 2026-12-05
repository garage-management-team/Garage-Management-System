import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  message,
  Alert,
} from 'antd';
import { LockOutlined } from '@ant-design/icons';

import api from '../../services/api';

const { Title, Text } = Typography;

interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

function ResetPassword() {
  const [form] = Form.useForm();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const token = searchParams.get('token');

  const handleResetPassword = async (values: {
    newPassword: string;
    confirmPassword: string;
  }) => {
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
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#f5f5f5',
        padding: '20px',
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 430,
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 25 }}>
          <Title level={2}>Reset Password</Title>

          <Text type="secondary">
            Enter your new password below.
          </Text>
        </div>

        {!token ? (
          <Alert
            message="Invalid Reset Link"
            description="The password reset token is missing. Please request a new password reset email."
            type="error"
            showIcon
          />
        ) : success ? (
          <>
            <Alert
              message="Password Reset Successful"
              description="Your password has been updated. You can now log in using your new password."
              type="success"
              showIcon
            />

            <Button
              type="primary"
              block
              style={{ marginTop: 20 }}
              onClick={() => navigate('/login')}
            >
              Go to Login
            </Button>
          </>
        ) : (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleResetPassword}
          >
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
                placeholder="Enter new password"
                size="large"
              />
            </Form.Item>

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
                placeholder="Confirm new password"
                size="large"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={loading}
              >
                Reset Password
              </Button>
            </Form.Item>
          </Form>
        )}
      </Card>
    </div>
  );
}

export default ResetPassword;