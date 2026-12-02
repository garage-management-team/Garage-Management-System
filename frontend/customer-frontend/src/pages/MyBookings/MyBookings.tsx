import { useEffect, useMemo, useState } from 'react';

import {
  Row,
  Col,
  Card,
  Typography,
  Input,
  Select,
  DatePicker,
  Button,
  Tag,
  Modal,
  Spin,
  Empty,
  message,
} from 'antd';

import {
  CalendarOutlined,
  SearchOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  HourglassOutlined,
  EyeOutlined,
  CarOutlined,
  ToolOutlined,
} from '@ant-design/icons';

import dayjs, { type Dayjs } from 'dayjs';

import { getMyBookings } from '../../services/bookingService';
import { getMyVehicles } from '../../services/vehicleService';
import { getActiveServices } from '../../services/serviceService';

import type { BookingResponse } from '../../types/booking.types';
import type { VehicleResponse } from '../../types/vehicle.types';

import './MyBookings.css';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface ServiceInfo {
  serviceId: string;
  serviceName: string;
  price: number;
  estimatedDurationMinutes: number;
}

function MyBookings() {
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
  const [services, setServices] = useState<ServiceInfo[]>([]);

  const [loading, setLoading] = useState(false);

  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const [dateRange, setDateRange] =
    useState<[Dayjs | null, Dayjs | null] | null>(null);

  const [selectedBooking, setSelectedBooking] =
    useState<BookingResponse | null>(null);

  const [isDetailsModalOpen, setIsDetailsModalOpen] =
    useState(false);

  // ==========================================
  // 1. FETCH BOOKINGS, VEHICLES AND SERVICES
  // ==========================================

  const fetchData = async () => {
    try {
      setLoading(true);

      const [bookingResponse, vehicleResponse, serviceResponse] =
        await Promise.all([
          getMyBookings(),
          getMyVehicles(),
          getActiveServices(),
        ]);

      setBookings(bookingResponse.data || []);
      setVehicles(vehicleResponse.data || []);
      setServices(serviceResponse.data || []);

    } catch (error: any) {
      console.error('My Bookings error:', error);

      message.error(
        error.response?.data?.message ||
        'Failed to load booking information'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================================
  // 2. GET VEHICLE INFORMATION
  // ==========================================

  const getVehicle = (vehicleId: string) => {
    return vehicles.find(
      (vehicle) => vehicle.vehicleId === vehicleId
    );
  };

  // ==========================================
  // 3. GET SERVICE INFORMATION
  // ==========================================

  const getService = (serviceId: string) => {
    return services.find(
      (service) => service.serviceId === serviceId
    );
  };

  // ==========================================
  // 4. BOOKING STATUS
  // ==========================================

  const getStatus = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PENDING':
      case 'PROCESSING':
        return {
          label: status === 'PROCESSING' ? 'Processing' : 'Pending',
          color: 'orange',
          className: 'status-pending',
          icon: <HourglassOutlined />,
        };

      case 'CONFIRMED':
        return {
          label: 'Confirmed',
          color: 'success',
          className: 'status-confirmed',
          icon: <CheckCircleOutlined />,
        };

      case 'REJECTED':
        return {
          label: status ==='Rejected',
          color: 'error',
          className: 'status-cancelled',
          icon: <CloseCircleOutlined />,
        };

      default:
        return {
          label: status,
          color: 'default',
          className: 'status-default',
          icon: <ClockCircleOutlined />,
        };
    }
  };

  // ==========================================
  // 5. SUMMARY COUNTS
  // ==========================================

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) =>
      ['PENDING', 'PROCESSING'].includes(
        booking.status.toUpperCase()
      )
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) =>
      ['CONFIRMED'].includes(
        booking.status.toUpperCase()
      )
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) =>
      ['REJECTED'].includes(
        booking.status.toUpperCase()
      )
  ).length;

  // ==========================================
  // 6. SEARCH AND FILTER
  // ==========================================

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {

      const vehicle = getVehicle(booking.vehicleId);

      const search = searchText.toLowerCase();

      const matchesSearch =
        booking.bookingId.toLowerCase().includes(search) ||
        booking.serviceName.toLowerCase().includes(search) ||
        vehicle?.brand.toLowerCase().includes(search) ||
        vehicle?.model.toLowerCase().includes(search) ||
        vehicle?.registrationNumber.toLowerCase().includes(search);

      const matchesStatus =
        selectedStatus === 'ALL' ||
        booking.status.toUpperCase() === selectedStatus;

      const bookingDate = dayjs(booking.bookingDate);

      const matchesDate =
        !dateRange ||
        (
          (!dateRange[0] ||
            !bookingDate.isBefore(dateRange[0], 'day')) &&
          (!dateRange[1] ||
            !bookingDate.isAfter(dateRange[1], 'day'))
        );

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [bookings, vehicles, searchText, selectedStatus, dateRange]);

  // ==========================================
  // 7. OPEN BOOKING DETAILS
  // ==========================================

  const openBookingDetails = (booking: BookingResponse) => {
    setSelectedBooking(booking);
    setIsDetailsModalOpen(true);
  };

  // ==========================================
  // 8. MAIN UI
  // ==========================================

  return (
    <div className="my-bookings-page">

      {/* Page Header */}

      <div className="booking-page-header">

        <div className="booking-page-title">

          <div className="booking-header-icon">
            <CalendarOutlined />
          </div>

          <div>
            <Title level={3}>My Bookings</Title>

            <Text type="secondary">
              View and manage your service bookings.
            </Text>
          </div>

        </div>

      </div>

      <Spin spinning={loading}>

        {/* Summary Cards */}

        <Row gutter={[16, 16]} className="booking-summary">

          <Col xs={12} lg={6}>
            <Card className="summary-card summary-total">

              <div className="summary-content">

                <div className="summary-icon">
                  <CalendarOutlined />
                </div>

                <div>
                  <Title level={3}>{totalBookings}</Title>
                  <Text>Total Bookings</Text>
                </div>

              </div>

            </Card>
          </Col>

          <Col xs={12} lg={6}>
            <Card className="summary-card summary-pending">

              <div className="summary-content">

                <div className="summary-icon">
                  <HourglassOutlined />
                </div>

                <div>
                  <Title level={3}>{pendingBookings}</Title>
                  <Text>Pending</Text>
                </div>

              </div>

            </Card>
          </Col>

          <Col xs={12} lg={6}>
            <Card className="summary-card summary-confirmed">

              <div className="summary-content">

                <div className="summary-icon">
                  <CheckCircleOutlined />
                </div>

                <div>
                  <Title level={3}>{confirmedBookings}</Title>
                  <Text>Confirmed</Text>
                </div>

              </div>

            </Card>
          </Col>

          <Col xs={12} lg={6}>
            <Card className="summary-card summary-cancelled">

              <div className="summary-content">

                <div className="summary-icon">
                  <CloseCircleOutlined />
                </div>

                <div>
                  <Title level={3}>{cancelledBookings}</Title>
                  <Text>Rejected</Text>
                </div>

              </div>

            </Card>
          </Col>

        </Row>

        {/* Search and Filters */}

        <div className="booking-filters">

          <Input
            prefix={<SearchOutlined />}
            placeholder="Search by service or vehicle..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />

          <Select
            value={selectedStatus}
            onChange={setSelectedStatus}
            className="booking-status-filter"
            options={[
              { value: 'ALL', label: 'All Status' },
              { value: 'PROCESSING', label: 'Processing' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'CONFIRMED', label: 'Confirmed' },
              { value: 'REJECTED', label: 'Rejected' },
            ]}
          />

          <RangePicker
            value={dateRange}
            onChange={(dates) =>
              setDateRange(dates as [Dayjs | null, Dayjs | null] | null)
            }
            format="DD MMM YYYY"
            placeholder={['Start Date', 'End Date']}
          />

        </div>

        {/* Booking List */}

        <div className="booking-list">

          {filteredBookings.length === 0 ? (

            <Empty
              description={
                bookings.length === 0
                  ? 'You have no bookings yet'
                  : 'No bookings match your search'
              }
            />

          ) : (

            filteredBookings.map((booking) => {

              const vehicle = getVehicle(booking.vehicleId);
              const service = getService(booking.serviceId);
              const status = getStatus(booking.status);

              return (

                <Card
                  key={booking.bookingId}
                  className="booking-item"
                  bordered={false}
                >

                  {/* Vehicle Information */}

                  <div className="booking-vehicle">

                    <div className="booking-car-image">
                      <CarOutlined />
                    </div>

                    <div>
                      <Text strong>
                        {vehicle
                          ? `${vehicle.brand} ${vehicle.model}`
                          : 'Vehicle'}
                      </Text>

                      <Text className="booking-registration">
                        {vehicle?.registrationNumber || booking.vehicleId}
                      </Text>
                    </div>

                  </div>

                  {/* Service Information */}

                  <div className="booking-service">

                    <ToolOutlined className="booking-service-icon" />

                    <div>
                      <Text strong>{booking.serviceName}</Text>

                      <Text className="booking-service-meta">
                        {service
                          ? `${service.estimatedDurationMinutes} mins`
                          : 'Duration unavailable'}
                        {'  |  '}
                        {service
                          ? `Rs. ${Number(service.price).toLocaleString()}`
                          : 'Price unavailable'}
                      </Text>
                    </div>

                  </div>

                  {/* Date and Time */}

                  <div className="booking-date-info">

                    <div>
                      <CalendarOutlined />

                      <Text strong>
                        {dayjs(booking.bookingDate).format('DD MMM YYYY')}
                      </Text>
                    </div>

                    <div>
                      <ClockCircleOutlined />

                      <Text>
                        {dayjs(`2000-01-01T${booking.startTime}`).format('hh:mm A')}
                        {' – '}
                        {dayjs(`2000-01-01T${booking.endTime}`).format('hh:mm A')}
                      </Text>
                    </div>

                  </div>

                  {/* Status */}

                  <div className="booking-status">

                    <Tag className={status.className}>
                      {status.icon} {status.label}
                    </Tag>

                  </div>

                  {/* View Details */}

                  <div className="booking-actions">

                    <Button
                      icon={<EyeOutlined />}
                      onClick={() => openBookingDetails(booking)}
                    >
                      View Details
                    </Button>

                  </div>

                </Card>

              );
            })

          )}

        </div>

      </Spin>

      {/* Booking Details Modal */}

           {/* Booking Details Modal */}

      <Modal
        title="Booking Details"
        open={isDetailsModalOpen}
        onCancel={() => setIsDetailsModalOpen(false)}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setIsDetailsModalOpen(false)}
            className="booking-details-close-btn"
          >
            Close
          </Button>,
        ]}
        width={650}
        centered
        className="booking-details-ant-modal"
      >
        {selectedBooking && (() => {
          const vehicle = getVehicle(selectedBooking.vehicleId);
          const service = getService(selectedBooking.serviceId);
          const status = getStatus(selectedBooking.status);

          return (
            <div className="booking-details-content">

              {/* Booking ID and Status */}

              <div className="booking-details-header">
                <div className="booking-details-id">
                  <span>BOOKING REFERENCE</span>
                  <strong>
                    {selectedBooking.bookingId}
                  </strong>
                </div>

                <Tag className={`booking-details-status ${status.className}`}>
                  {status.icon} {status.label}
                </Tag>
              </div>

              {/* Vehicle Information */}

              <div className="booking-details-section">
                <div className="booking-details-section-title">
                  <CarOutlined />
                  <h3>Vehicle Information</h3>
                </div>

                <div className="booking-details-grid">
                  <div className="booking-detail-item">
                    <span>Vehicle</span>
                    <strong>
                      {vehicle
                        ? `${vehicle.brand} ${vehicle.model}`
                        : 'Unavailable'}
                    </strong>
                  </div>

                  <div className="booking-detail-item">
                    <span>Registration Number</span>
                    <strong>
                      {vehicle?.registrationNumber || 'Unavailable'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Service Information */}

              <div className="booking-details-section">
                <div className="booking-details-section-title">
                  <ToolOutlined />
                  <h3>Service Information</h3>
                </div>

                <div className="booking-details-grid">
                  <div className="booking-detail-item">
                    <span>Service Name</span>
                    <strong>{selectedBooking.serviceName}</strong>
                  </div>

                  <div className="booking-detail-item">
                    <span>Service Price</span>
                    <strong className="booking-detail-price">
                      {service
                        ? `Rs. ${Number(service.price).toLocaleString()}`
                        : 'Unavailable'}
                    </strong>
                  </div>

                  <div className="booking-detail-item">
                    <span>Estimated Duration</span>
                    <strong>
                      {service
                        ? `${service.estimatedDurationMinutes} minutes`
                        : 'Unavailable'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Appointment Information */}

              <div className="booking-details-section">
                <div className="booking-details-section-title">
                  <CalendarOutlined />
                  <h3>Appointment Information</h3>
                </div>

                <div className="booking-details-grid">
                  <div className="booking-detail-item">
                    <span>Booking Date</span>
                    <strong>
                      {dayjs(selectedBooking.bookingDate).format('DD MMM YYYY')}
                    </strong>
                  </div>

                  <div className="booking-detail-item">
                    <span>Appointment Time</span>
                    <strong>
                      {dayjs(`2000-01-01T${selectedBooking.startTime}`).format('hh:mm A')}
                      {' – '}
                      {dayjs(`2000-01-01T${selectedBooking.endTime}`).format('hh:mm A')}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Customer Note */}

              {selectedBooking.customerNote && (
                <div className="booking-details-message booking-details-customer-note">
                  <strong>Customer Note</strong>
                  <p>{selectedBooking.customerNote}</p>
                </div>
              )}

              {/* Rejection Reason */}

              {selectedBooking.rejectionReason && (
                <div className="booking-details-message booking-details-rejection">
                  <strong>Rejection Reason</strong>
                  <p>{selectedBooking.rejectionReason}</p>
                </div>
              )}

              {/* Cancellation Reason */}

              {selectedBooking.cancellationReason && (
                <div className="booking-details-message booking-details-cancellation">
                  <strong>Cancellation Reason</strong>
                  <p>{selectedBooking.cancellationReason}</p>
                </div>
              )}

            </div>
          );
        })()}
      </Modal>

    </div>
  );
}

export default MyBookings;