import {
  Button,
  Card,
  Form,
  Input,
  Typography,
  Row,
  Col,
  message,
} from 'antd';

import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  UserAddOutlined,
  LoginOutlined,
} from '@ant-design/icons';

import { Link, useNavigate } from 'react-router-dom';

import type { CustomerRegistrationRequest } from '../../types/auth.types';

import { registerCustomer } from '../../services/authService';

import './Auth.css';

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
        error.response?.data?.message ||
        'Registration failed. Please try again.';

      message.error(errorMessage);
    }
  };

  return (
    <div className="auth-page">
      <Card className="auth-card register-card" bordered={false}>
        {/* Left illustration panel */}
        <div className="auth-visual-panel register-visual-panel">
          <div className="auth-brand">
            <img src="/gms-logo.png" alt="AutoCare Logo" />

            <div>
              <h2>AutoCare</h2>
              <span>Garage System</span>
            </div>
          </div>

          <div className="auth-visual-content">
            <Title level={2}>
              Join AutoCare Customer Portal
            </Title>

            <div className="auth-benefits">
              <div>
                <span className="benefit-check">✓</span>
                Book garage services online
              </div>

              <div>
                <span className="benefit-check">✓</span>
                Manage your vehicles
              </div>

              <div>
                <span className="benefit-check">✓</span>
                Track service history
              </div>

              <div>
                <span className="benefit-check">✓</span>
                Get real-time notifications
              </div>
            </div>
          </div>

          <div className="auth-visual-bottom">
            <div className="visual-feature-icon">🚗</div>
            <div className="visual-feature-icon">🔧</div>
          </div>
        </div>

        {/* Right registration form */}
        <div className="auth-form-panel register-form-panel">
          <div className="auth-form-content">
            <div className="mobile-brand">
              <img src="/logo.png" alt="AutoCare Logo" />
              <span>AutoCare</span>
            </div>

            <div className="auth-heading">
              <Title level={2}>Create Your Account</Title>
              <Text>Register to start using AutoCare</Text>
            </div>

            <Form
              layout="vertical"
              onFinish={onFinish}
              requiredMark={false}
              size="large"
            >
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="First Name"
                    name="firstName"
                    rules={[
                      {
                        required: true,
                        message: 'Enter your first name!',
                      },
                    ]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="First name"
                      autoComplete="given-name"
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Last Name"
                    name="lastName"
                    rules={[
                      {
                        required: true,
                        message: 'Enter your last name!',
                      },
                    ]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="Last name"
                      autoComplete="family-name"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Email"
                name="email"
                rules={[
                  {
                    required: true,
                    message: 'Enter your email!',
                  },
                  {
                    type: 'email',
                    message: 'Enter a valid email!',
                  },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Enter your email"
                  autoComplete="email"
                />
              </Form.Item>

              <Form.Item
                label="Phone Number"
                name="phone"
                rules={[
                  {
                    required: true,
                    message: 'Enter your phone number!',
                  },
                ]}
              >
                <Input
                  prefix={<PhoneOutlined />}
                  placeholder="Enter your phone number"
                  autoComplete="tel"
                />
              </Form.Item>

              <Form.Item
                label="Password"
                name="password"
                rules={[
                  {
                    required: true,
                    message: 'Enter your password!',
                  },
                  {
                    min: 8,
                    message: 'Minimum 8 characters required!',
                  },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Create a password"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item
                label="Confirm Password"
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  {
                    required: true,
                    message: 'Please confirm your password!',
                  },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (
                        !value ||
                        getFieldValue('password') === value
                      ) {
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
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item className="auth-button-item">
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  className="auth-submit-button"
                  icon={<UserAddOutlined />}
                >
                  Register
                </Button>
              </Form.Item>
            </Form>

            <div className="auth-divider">
              <span>Already have an account?</span>
            </div>

            <Link to="/login" className="auth-login-link">
              <LoginOutlined /> Login to your account
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default Register;