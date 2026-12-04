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
} from '@ant-design/icons';

import {
  getMyProfile,
  updateMyProfile,
} from '../../services/customerService';

import type {
  CustomerProfile,
  CustomerProfileUpdateRequest,
} from '../../types/customer.types';

import './MyProfile.css';

const { Title, Text } = Typography;

function MyProfile() {
  const [form] = Form.useForm();

  const [profile, setProfile] = useState<CustomerProfile | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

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

  if (loading) {
    return (
      <div className="profile-loading">
        <Spin size="large" />
      </div>
    );
  }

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

  return (
    <div className="my-profile-page">

      {/* PAGE HEADER */}

      <div className="profile-page-header">
        <div>
          <Title level={3}>My Profile</Title>

          <Text type="secondary">
            Home / My Profile
          </Text>
        </div>
      </div>

      {/* PROFILE SUMMARY */}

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

      {/* PERSONAL INFORMATION */}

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

    </div>
  );
}

export default MyProfile;