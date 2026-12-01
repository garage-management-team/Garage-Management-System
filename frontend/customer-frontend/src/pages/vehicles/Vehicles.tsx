import { useEffect, useState } from 'react';

import {
  Button,
  Card,
  Col,
  Empty,
  Modal,
  Row,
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
    <div>

      {/* Page Header */}

      <Row justify="space-between" align="middle">

        <Col>
          <Title level={2}>My Vehicles</Title>

          <Text type="secondary">
            Manage the vehicles registered under your account.
          </Text>
        </Col>

        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openAddModal}
          >
            Add Vehicle
          </Button>
        </Col>

      </Row>

      {/* Vehicle List */}

      <Spin spinning={loading}>

        <Row gutter={[20, 20]} style={{ marginTop: 25 }}>

          {vehicles.length === 0 && !loading ? (

            <Col span={24}>
              <Card>

                <Empty description="No vehicles added yet">

                  <Button
                    type="primary"
                    onClick={openAddModal}
                  >
                    Add Your First Vehicle
                  </Button>

                </Empty>

              </Card>
            </Col>

          ) : (

            vehicles.map((vehicle) => (

              <Col
                xs={24}
                sm={12}
                lg={8}
                key={vehicle.vehicleId}
              >

                <Card
                  actions={[

                    // Edit Button

                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => openEditModal(vehicle)}
                    >
                      Edit
                    </Button>,

                    // Delete Button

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
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                      >
                        Delete
                      </Button>

                    </Popconfirm>,

                  ]}
                >

                  <CarOutlined
                    style={{
                      fontSize: 35,
                      color: '#155eef',
                    }}
                  />

                  <Title level={4}>
                    {vehicle.brand} {vehicle.model}
                  </Title>

                  <Tag color="blue">
                    {vehicle.registrationNumber}
                  </Tag>

                  <p>
                    <strong>Year:</strong>{' '}
                    {vehicle.manufactureYear}
                  </p>

                  <p>
                    <strong>Type:</strong>{' '}
                    {vehicle.vehicleType}
                  </p>

                  <p>
                    <strong>Color:</strong>{' '}
                    {vehicle.color || 'Not specified'}
                  </p>

                </Card>

              </Col>

            ))

          )}

        </Row>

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

              <Input
                placeholder="Example: ABC-1234"
              />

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

            <Input
              placeholder="Example: Toyota"
            />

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

            <Input
              placeholder="Example: Aqua"
            />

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

            <Input
              placeholder="Example: White"
            />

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