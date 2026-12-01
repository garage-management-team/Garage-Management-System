import { Button, Card, Form, Input, Typography, Row, Col, message } from 'antd';
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  CarOutlined,
} from '@ant-design/icons';
import { Link,useNavigate } from 'react-router-dom';
import type { CustomerRegistrationRequest } from '../../types/auth.types';
import './Auth.css';
import { registerCustomer } from '../../services/authService';

const { Title, Text } = Typography;

interface RegisterFormValues extends CustomerRegistrationRequest {
confirmPassword: string;
}


function Register() {
const navigate = useNavigate();
const onFinish = async (values: RegisterFormValues) => {
try {
const { confirmPassword, ...registrationData } = values;
await registerCustomer(registrationData);

  message.success('Registration successful! Please log in.');

  navigate('/login');
} catch (error: any) {
  const errorMessage =
    error.response?.data?.message || 'Registration failed. Please try again.';

  message.error(errorMessage);
}
}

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
          Create Account
        </Title>

        <Form
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
        >
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                label="First Name"
                name="firstName"
                rules={[{ required: true, message: 'Enter first name!' }]}
              >
                <Input prefix={<UserOutlined />} placeholder="First Name" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Last Name"
                name="lastName"
                rules={[{ required: true, message: 'Enter last name!' }]}
              >
                <Input prefix={<UserOutlined />} placeholder="Last Name" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Enter your email!' },
              { type: 'email', message: 'Enter a valid email!' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="Email Address" />
          </Form.Item>

          <Form.Item
            label="Phone Number"
            name="phone"
            rules={[{ required: true, message: 'Enter phone number!' }]}
          >
            <Input prefix={<PhoneOutlined />} placeholder="Phone Number" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: 'Enter password!' },
              { min: 8, message: 'Minimum 8 characters required!' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Confirm your password!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }

                  return Promise.reject(
                    new Error('Passwords do not match!')
                  );
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Confirm Password"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              className="auth-submit-button"
            >
              Register
            </Button>
          </Form.Item>
        </Form>

        <div className="auth-footer">
          <Text>Already have an account? </Text>
          <Link to="/login">Login</Link>
        </div>

      </Card>
    </div>
  );
}

export default Register;