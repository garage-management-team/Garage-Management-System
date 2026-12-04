import { Button, Card, Form, Input, message, Typography } from 'antd';

import {
  UserOutlined,
  LockOutlined,
  CarOutlined,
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

      // Login through AuthContext
      await login(values);

      message.success('Login successful!');

      // Navigate to customer dashboard
      navigate('/dashboard', { replace: true });

    } catch (error: any) {

      const errorMessage =
        error.response?.data?.message ||
        'Invalid email or password.';

      message.error(errorMessage);

    }

  };

  return (

    <div className="auth-container">

      <Card className="auth-card">

        <div className="auth-header">

          <CarOutlined className="auth-logo" />

          <Title level={3} className="auth-title">
            Garage Management System
          </Title>

          <Text className="auth-subtitle">
            Customer Portal
          </Text>

        </div>

        <Title level={4} style={{ textAlign: 'center' }}>
          Login
        </Title>

        <Form
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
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
              size="large"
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
              size="large"
            />

          </Form.Item>

          <Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              block
              className="auth-submit-button"
            >
              Login
            </Button>

          </Form.Item>

        </Form>

        <div className="auth-footer">

          <Text>Don't have an account? </Text>

          <Link to="/register">
            Register
          </Link>

        </div>

      </Card>

    </div>

  );

}

export default Login;