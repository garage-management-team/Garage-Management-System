import { useEffect, useState } from 'react';

import {
  Button,
  Card,
  Empty,
  Modal,
  Row,
  Col,
  Form,
  Input,
  InputNumber,
  Select,
  Typography,
  Tag,
  message,
  Spin,
  Popconfirm,
} from 'antd';

import {
  PlusOutlined,
  CarOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';

import {
  addVehicle,
  getMyVehicles,
  updateVehicle,
  deleteVehicle,
} from '../../services/vehicleService';

import type {
  VehicleCreateRequest,
  VehicleResponse,
  VehicleUpdateRequest,
} from '../../types/vehicle.types';

import './Vehicles.css';

const { Title, Text } = Typography;

function Vehicles() {
  // Vehicle list
  const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);

  // Loading states
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Currently editing vehicle
  const [editingVehicle, setEditingVehicle] =
    useState<VehicleResponse | null>(null);

  const [form] = Form.useForm();

  // ==========================================
  // 1. GET ALL CUSTOMER VEHICLES
  // ==========================================

  const fetchVehicles = async () => {
    try {
      setLoading(true);

      const response = await getMyVehicles();

      setVehicles(response.data || []);

    } catch (error: any) {
      message.error(
        error.response?.data?.message ||
        'Failed to load vehicles'
      );
    } finally {
      setLoading(false);
    }
  };

  // Load vehicles when page opens
  useEffect(() => {
    fetchVehicles();
  }, []);

  // ==========================================
  // 2. OPEN ADD VEHICLE MODAL
  // ==========================================

  const openAddModal = () => {
    setEditingVehicle(null);

    form.resetFields();

    setIsModalOpen(true);
  };

  // ==========================================
  // 3. ADD NEW VEHICLE
  // ==========================================

  const handleAddVehicle = async (
    values: VehicleCreateRequest
  ) => {
    try {
      setSubmitting(true);

      await addVehicle(values);

      message.success('Vehicle added successfully!');

      form.resetFields();

      setIsModalOpen(false);

      await fetchVehicles();

    } catch (error: any) {
      message.error(
        error.response?.data?.message ||
        'Failed to add vehicle'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // 4. OPEN EDIT VEHICLE MODAL
  // ==========================================

  const openEditModal = (vehicle: VehicleResponse) => {
    setEditingVehicle(vehicle);

    form.setFieldsValue({
      brand: vehicle.brand,
      model: vehicle.model,
      manufactureYear: vehicle.manufactureYear,
      vehicleType: vehicle.vehicleType,
      color: vehicle.color,
      serviceIntervalDays: vehicle.serviceIntervalDays ?? undefined,
    });

    setIsModalOpen(true);
  };

  // ==========================================
  // 5. UPDATE VEHICLE
  // ==========================================

  const handleEditVehicle = async (
    values: VehicleUpdateRequest
  ) => {
    if (!editingVehicle) return;

    try {
      setSubmitting(true);

      await updateVehicle(
        editingVehicle.vehicleId,
        values
      );

      message.success('Vehicle updated successfully!');

      form.resetFields();

      setEditingVehicle(null);

      setIsModalOpen(false);

      await fetchVehicles();

    } catch (error: any) {
      message.error(
        error.response?.data?.message ||
        'Failed to update vehicle'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // 6. DELETE VEHICLE
  // ==========================================

  const handleDeleteVehicle = async (
    vehicleId: string
  ) => {
    try {
      await deleteVehicle(vehicleId);

      message.success('Vehicle deleted successfully!');

      await fetchVehicles();

    } catch (error: any) {
      message.error(
        error.response?.data?.message ||
        'Failed to delete vehicle'
      );
    }
  };

  // ==========================================
  // 7. CLOSE MODAL
  // ==========================================

  const handleCloseModal = () => {
    setIsModalOpen(false);

    setEditingVehicle(null);

    form.resetFields();
  };

  // ==========================================
  // 8. MAIN UI
  // ==========================================

  return (
    <div className="vehicles-page">

      {/* Page Header */}

      <div className="vehicles-header">

        <div>
          <Title level={2}>My Vehicles</Title>

          <Text type="secondary">
            Manage the vehicles registered under your account.
          </Text>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openAddModal}
          className="add-vehicle-btn"
        >
          Add Vehicle
        </Button>

      </div>

      {/* Vehicle Cards */}

      <Spin spinning={loading}>

        {vehicles.length === 0 && !loading ? (

          <div className="empty-vehicles">

            <Empty description="No vehicles added yet">

              <Button
                type="primary"
                onClick={openAddModal}
              >
                Add Your First Vehicle
              </Button>

            </Empty>

          </div>

        ) : (

          <Row
            gutter={[20, 20]}
            className="vehicle-list"
          >

            {vehicles.map((vehicle) => (

              <Col
                xs={24}
                sm={12}
                lg={8}
                xl={6}
                key={vehicle.vehicleId}
              >

                <Card
                  className="vehicle-card"
                  bordered={false}
                >

                  {/* Vehicle Icon */}

                  <div className="vehicle-card-top">

                    <div className="vehicle-icon-box">
                      <CarOutlined />
                    </div>

                  </div>

                  {/* Registration Number */}

                  <div className="vehicle-registration">

                    <Tag color="blue">
                      {vehicle.registrationNumber}
                    </Tag>

                  </div>

                  {/* Vehicle Information */}

                  <div className="vehicle-main-info">

                    <Title level={4}>
                      {vehicle.brand} {vehicle.model}
                    </Title>

                    <Text type="secondary">
                      {vehicle.vehicleType}
                    </Text>

                  </div>

                  {/* Divider */}

                  <div className="vehicle-divider" />

                  {/* Year and Color */}

                  <div className="vehicle-details-grid">

                    <div>

                      <Text className="vehicle-detail-label">
                        MODEL YEAR
                      </Text>

                      <Text className="vehicle-detail-value">
                        {vehicle.manufactureYear}
                      </Text>

                    </div>

                    <div className="vehicle-color-info">

                      <Text className="vehicle-detail-label">
                        EXTERIOR COLOR
                      </Text>

                      <div className="vehicle-color-value">

                        <span className="color-dot" />

                        <Text className="vehicle-detail-value">
                          {vehicle.color || 'Not specified'}
                        </Text>

                      </div>

                    </div>

                    <div className="vehicle-service-interval">

                      <Text className="vehicle-detail-label">
                        SERVICE INTERVAL
                      </Text>

                      <Text className="vehicle-detail-value">
                        {vehicle.serviceIntervalDays
                          ? `${vehicle.serviceIntervalDays} Days`
                          : 'Not set'}
                      </Text>

                    </div>

                  </div>

                  {/* Edit and Delete Buttons */}

                  <div className="vehicle-card-footer">

                    <Button
                      icon={<EditOutlined />}
                      onClick={() => openEditModal(vehicle)}
                    >
                      Edit
                    </Button>

                    <Popconfirm
                      title="Delete this vehicle?"
                      description="Are you sure you want to delete this vehicle?"
                      onConfirm={() =>
                        handleDeleteVehicle(vehicle.vehicleId)
                      }
                      okText="Yes"
                      cancelText="No"
                    >

                      <Button
                        danger
                        type="text"
                        icon={<DeleteOutlined />}
                      />

                    </Popconfirm>

                  </div>

                </Card>

              </Col>

            ))}

          </Row>

        )}

      </Spin>

      {/* Add / Edit Vehicle Modal */}

      <Modal
        title={
          editingVehicle
            ? 'Edit Vehicle'
            : 'Add New Vehicle'
        }
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        destroyOnHidden
      >

        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => {

            if (editingVehicle) {
              handleEditVehicle(values);
            } else {
              handleAddVehicle(values);
            }

          }}
        >

          {/* Registration Number */}

          {!editingVehicle && (

            <Form.Item
              label="Registration Number"
              name="registrationNumber"
              rules={[
                {
                  required: true,
                  message: 'Enter registration number',
                },
              ]}
            >

              <Input placeholder="Example: ABC-1234" />

            </Form.Item>

          )}

          {/* Brand */}

          <Form.Item
            label="Brand"
            name="brand"
            rules={[
              {
                required: true,
                message: 'Enter vehicle brand',
              },
            ]}
          >

            <Input placeholder="Example: Toyota" />

          </Form.Item>

          {/* Model */}

          <Form.Item
            label="Model"
            name="model"
            rules={[
              {
                required: true,
                message: 'Enter vehicle model',
              },
            ]}
          >

            <Input placeholder="Example: Aqua" />

          </Form.Item>

          {/* Manufacturing Year */}

          <Form.Item
            label="Manufacturing Year"
            name="manufactureYear"
            rules={[
              {
                required: true,
                message: 'Enter manufacturing year',
              },
            ]}
          >

            <InputNumber
              placeholder="Example: 2022"
              min={1886}
              max={2100}
              style={{ width: '100%' }}
            />

          </Form.Item>

          {/* Service Interval */}

          <Form.Item
            label="Service Interval (Days)"
            name="serviceIntervalDays"
            rules={[
              {
                required: true,
                message: 'Enter the service interval in days',
              },
              {
                validator: (_, value) =>
                  Number.isInteger(value) && value > 0
                    ? Promise.resolve()
                    : Promise.reject(
                        new Error('Service interval must be a positive whole number')
                      ),
              },
            ]}
          >

            <InputNumber
              placeholder="Example: 90"
              min={1}
              max={3650}
              precision={0}
              step={1}
              style={{ width: '100%' }}
            />

          </Form.Item>

          {/* Vehicle Type */}

          <Form.Item
            label="Vehicle Type"
            name="vehicleType"
            rules={[
              {
                required: true,
                message: 'Select vehicle type',
              },
            ]}
          >

            <Select placeholder="Select vehicle type">

              <Select.Option value="CAR">
                Car
              </Select.Option>

              <Select.Option value="SUV">
                SUV
              </Select.Option>

              <Select.Option value="VAN">
                Van
              </Select.Option>

              <Select.Option value="MOTORCYCLE">
                Motorcycle
              </Select.Option>

              <Select.Option value="THREE_WHEELER">
                Three Wheeler
              </Select.Option>

              <Select.Option value="TRUCK">
                Truck
              </Select.Option>

            </Select>

          </Form.Item>

          {/* Color */}

          <Form.Item
            label="Color"
            name="color"
          >

            <Input placeholder="Example: White" />

          </Form.Item>

          {/* Submit Button */}

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={submitting}
          >

            {editingVehicle
              ? 'Update Vehicle'
              : 'Add Vehicle'}

          </Button>

        </Form>

      </Modal>

    </div>
  );
}

export default Vehicles;