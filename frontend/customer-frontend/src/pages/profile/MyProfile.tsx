import { useEffect, useState } from 'react';

import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Input,
  Form,
  Spin,
  message,
  Avatar,
  Tag,
} from 'antd';

import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  InfoCircleOutlined,
  LockOutlined,
} from '@ant-design/icons';

import { useNavigate } from 'react-router-dom';

import {
  getMyProfile,
  updateMyProfile,
} from '../../services/customerService';

import api from '../../services/api';

import type {
  CustomerProfile,
  CustomerProfileUpdateRequest,
} from '../../types/customer.types';

import './MyProfile.css';

const { Title, Text } = Typography;

interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

function MyProfile() {
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const navigate = useNavigate();

  const [profile, setProfile] = useState<CustomerProfile | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // =====================================
  // FETCH CUSTOMER PROFILE
  // =====================================

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await getMyProfile();

      setProfile(response);

      form.setFieldsValue({
        firstName: response.firstName,
        lastName: response.lastName,
        email: response.email,
        phone: response.phone || '',
      });

    } catch (error: any) {
      console.error('Profile fetch error:', error);

      message.error(
        error.response?.data?.message ||
        'Failed to load customer profile'
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // =====================================
  // ENABLE EDIT MODE
  // =====================================

  const handleEdit = () => {
    if (!profile) return;

    form.setFieldsValue({
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phone: profile.phone || '',
    });

    setIsEditing(true);
  };

  // =====================================
  // CANCEL EDITING
  // =====================================

  const handleCancel = () => {
    if (!profile) return;

    form.setFieldsValue({
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phone: profile.phone || '',
    });

    setIsEditing(false);
  };

  // =====================================
  // UPDATE CUSTOMER PROFILE
  // =====================================

  const handleUpdate = async (
    values: CustomerProfileUpdateRequest
  ) => {
    try {
      setSaving(true);

      const response = await updateMyProfile(values);

      setProfile(response);

      form.setFieldsValue({
        firstName: response.firstName,
        lastName: response.lastName,
        email: response.email,
        phone: response.phone || '',
      });

      setIsEditing(false);

      message.success('Profile updated successfully!');

    } catch (error: any) {
      console.error('Profile update error:', error);

      message.error(
        error.response?.data?.message ||
        'Failed to update profile'
      );

    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // CHANGE CUSTOMER PASSWORD
  // =====================================

  const handleChangePassword = async (
    values: ChangePasswordForm
  ) => {
    try {
      setChangingPassword(true);

      await api.post('/auth/change-password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      passwordForm.resetFields();

      message.success(
        'Password changed successfully. Please log in again.'
      );

      // Backend clears ACCESS_TOKEN and REFRESH_TOKEN.
      // Reloading also resets the frontend authentication state.
      window.location.replace('/login');

    } catch (error: any) {
      console.error('Change password error:', error);

      message.error(
        error.response?.data?.message ||
        'Failed to change password. Please try again.'
      );

    } finally {
      setChangingPassword(false);
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="profile-loading">
        <Spin size="large" />
      </div>
    );
  }

  // =====================================
  // PROFILE ERROR
  // =====================================

  if (!profile) {
    return (
      <div className="profile-error">
        <Text>Unable to load customer profile.</Text>

        <Button onClick={fetchProfile}>
          Try Again
        </Button>
      </div>
    );
  }

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="my-profile-page">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div className="profile-page-header">
        <div>
          <Title level={3}>My Profile</Title>

          <Text type="secondary">
            Home / My Profile
          </Text>
        </div>
      </div>

      {/* =====================================
          PROFILE SUMMARY
      ===================================== */}

      <Card className="profile-summary-card" bordered={false}>

        <Row align="middle" gutter={[24, 20]}>

          <Col>
            <Avatar
              size={115}
              icon={<UserOutlined />}
              className="profile-avatar"
            />
          </Col>

          <Col flex="1">

            <Title level={3} className="profile-customer-name">
              {profile.firstName} {profile.lastName}
            </Title>

            <div className="profile-email">
              <MailOutlined />
              <Text>{profile.email}</Text>
            </div>

            <Tag color="blue" className="customer-account-tag">
              <UserOutlined /> Customer Account
            </Tag>

          </Col>

          <Col>
            {!isEditing && (
              <Button
                type="primary"
                size="large"
                icon={<EditOutlined />}
                onClick={handleEdit}
                className="profile-edit-button"
              >
                Edit Profile
              </Button>
            )}
          </Col>

        </Row>

      </Card>

      {/* =====================================
          PERSONAL INFORMATION
      ===================================== */}

      <Card className="personal-information-card" bordered={false}>

        <div className="profile-section-title">
          <InfoCircleOutlined />

          <Title level={4}>
            Personal Information
          </Title>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdate}
        >

          <Row gutter={[24, 8]}>

            {/* FIRST NAME */}

            <Col xs={24} md={12}>
              <Form.Item
                label="First Name"
                name="firstName"
                rules={[
                  {
                    required: true,
                    message: 'Please enter your first name',
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  disabled={!isEditing}
                  placeholder="Enter first name"
                  size="large"
                />
              </Form.Item>
            </Col>

            {/* LAST NAME */}

            <Col xs={24} md={12}>
              <Form.Item
                label="Last Name"
                name="lastName"
                rules={[
                  {
                    required: true,
                    message: 'Please enter your last name',
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  disabled={!isEditing}
                  placeholder="Enter last name"
                  size="large"
                />
              </Form.Item>
            </Col>

            {/* EMAIL */}

            <Col xs={24} md={12}>
              <Form.Item
                label="Email Address"
                name="email"
                rules={[
                  {
                    required: true,
                    message: 'Please enter your email',
                  },
                  {
                    type: 'email',
                    message: 'Please enter a valid email address',
                  },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  disabled={!isEditing}
                  placeholder="Enter email address"
                  size="large"
                />
              </Form.Item>
            </Col>

            {/* PHONE */}

            <Col xs={24} md={12}>
              <Form.Item
                label="Phone Number"
                name="phone"
              >
                <Input
                  prefix={<PhoneOutlined />}
                  disabled={!isEditing}
                  placeholder="Enter phone number"
                  size="large"
                />
              </Form.Item>
            </Col>

          </Row>

          {/* EDIT ACTIONS */}

          {isEditing && (
            <div className="profile-form-actions">

              <Button
                icon={<CloseOutlined />}
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={saving}
              >
                Save Changes
              </Button>

            </div>
          )}

        </Form>

      </Card>

      {/* =====================================
          CHANGE PASSWORD
      ===================================== */}

      <Card
        className="personal-information-card"
        bordered={false}
      >

        <div className="profile-section-title">
          <LockOutlined />

          <Title level={4}>
            Change Password
          </Title>
        </div>

        <Text type="secondary">
          Update your password regularly to keep your account secure.
        </Text>

        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handleChangePassword}
          autoComplete="off"
          style={{ marginTop: 24 }}
        >

          <Row gutter={[24, 8]}>

            {/* CURRENT PASSWORD */}

            <Col xs={24} md={12}>
              <Form.Item
                label="Current Password"
                name="currentPassword"
                rules={[
                  {
                    required: true,
                    message: 'Please enter your current password',
                  },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Enter current password"
                  size="large"
                />
              </Form.Item>
            </Col>

            {/* NEW PASSWORD */}

            <Col xs={24} md={12}>
              <Form.Item
                label="New Password"
                name="newPassword"
                rules={[
                  {
                    required: true,
                    message: 'Please enter your new password',
                  },
                  {
                    min: 8,
                    message: 'Password must contain at least 8 characters',
                  },
                  {
                    max: 100,
                    message: 'Password cannot exceed 100 characters',
                  },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (
                        !value ||
                        value !== getFieldValue('currentPassword')
                      ) {
                        return Promise.resolve();
                      }

                      return Promise.reject(
                        new Error(
                          'New password must be different from current password'
                        )
                      );
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Enter new password"
                  size="large"
                />
              </Form.Item>
            </Col>

            {/* CONFIRM PASSWORD */}

            <Col xs={24} md={12}>
              <Form.Item
                label="Confirm New Password"
                name="confirmPassword"
                dependencies={['newPassword']}
                rules={[
                  {
                    required: true,
                    message: 'Please confirm your new password',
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
                        new Error('Passwords do not match')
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
            </Col>

          </Row>

          {/* PASSWORD ACTIONS */}

          <div className="profile-form-actions">

            <Button
              onClick={() => passwordForm.resetFields()}
              disabled={changingPassword}
            >
              Clear
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              icon={<LockOutlined />}
              loading={changingPassword}
            >
              Change Password
            </Button>

          </div>

        </Form>

      </Card>

    </div>
  );
}

export default MyProfile;