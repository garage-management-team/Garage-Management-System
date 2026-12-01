import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
    Card,
    Row,
    Col,
    Typography,
    Select,
    DatePicker,
    Button,
    Input,
    Spin,
    Empty,
    message,
    Tag,
    Divider,
} from 'antd';

import {
    CarOutlined,
    ToolOutlined,
    CalendarOutlined,
    ClockCircleOutlined,
} from '@ant-design/icons';

import dayjs, { type Dayjs } from 'dayjs';

import { getMyVehicles } from '../../services/vehicleService';
import { getActiveServices } from '../../services/serviceService';

import {
    getAvailableSlots,
    createBooking,
} from '../../services/bookingService';

import type { VehicleResponse } from '../../types/vehicle.types';
import type { GarageService } from '../../types/service.types';

import type {
    AvailableSlotResponse,
    BookingCreateRequest,
} from '../../types/booking.types';

const { Title, Text } = Typography;
const { TextArea } = Input;

const Bookings = () => {

    // Read selected service ID from URL
    const [searchParams] = useSearchParams();
    const selectedServiceId = searchParams.get('serviceId');

    // Data states
    const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
    const [services, setServices] = useState<GarageService[]>([]);
    const [slots, setSlots] = useState<AvailableSlotResponse[]>([]);

    // Form states
    const [vehicleId, setVehicleId] = useState<string>();
    const [serviceId, setServiceId] = useState<string>();
    const [bookingDate, setBookingDate] = useState<Dayjs | null>(null);
    const [selectedSlot, setSelectedSlot] =
        useState<AvailableSlotResponse | null>(null);
    const [customerNote, setCustomerNote] = useState('');

    // Loading states
    const [loading, setLoading] = useState(true);
    const [searchingSlots, setSearchingSlots] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Load vehicles and services
    useEffect(() => {

        const loadData = async () => {

            try {
                setLoading(true);

                const [vehicleResponse, serviceResponse] = await Promise.all([
                    getMyVehicles(),
                    getActiveServices(),
                ]);

                const vehicleData = vehicleResponse.data || [];
                const serviceData = serviceResponse.data || [];

                setVehicles(vehicleData);
                setServices(serviceData);

                // Automatically select service passed from Services page
                if (selectedServiceId) {

                    const serviceExists = serviceData.some(
                        (service: GarageService) =>
                            service.serviceId === selectedServiceId
                    );

                    if (serviceExists) {
                        setServiceId(selectedServiceId);
                    } else {
                        message.warning('Selected service is not available');
                        setServiceId(undefined);
                    }

                } else {
                    setServiceId(undefined);
                }

            } catch (error) {
                console.error('Error loading booking information:', error);
                message.error('Failed to load booking information');
            } finally {
                setLoading(false);
            }

        };

        loadData();

    }, [selectedServiceId]);

    // Search available time slots
    const handleSearchSlots = async () => {

        if (!vehicleId || !serviceId || !bookingDate) {
            message.warning('Please select vehicle, service and booking date');
            return;
        }

        try {

            setSearchingSlots(true);
            setSlots([]);
            setSelectedSlot(null);

            const response = await getAvailableSlots({
                vehicleId,
                serviceId,
                date: bookingDate.format('YYYY-MM-DD'),
            });

            const availableSlots = response.data || [];

            setSlots(availableSlots);

            if (availableSlots.length === 0) {
                message.info('No available slots for this date');
            }

        } catch (error) {

            console.error('Error retrieving available slots:', error);
            message.error('Failed to retrieve available slots');

        } finally {
            setSearchingSlots(false);
        }

    };

    // Create booking
    const handleCreateBooking = async () => {

        if (!vehicleId || !serviceId || !bookingDate || !selectedSlot) {
            message.warning('Please complete all required selections');
            return;
        }

        const payload: BookingCreateRequest = {

            vehicleId,
            serviceId,
            slotId: selectedSlot.slotId,

            bookingDate: bookingDate.format('YYYY-MM-DD'),

            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,

            customerNote: customerNote.trim() || undefined,

        };

        try {

            setSubmitting(true);

            const response = await createBooking(payload);

            if (response.success) {

                message.success('Booking request submitted successfully!');

                // Reset booking form
                setVehicleId(undefined);
                setBookingDate(null);
                setSelectedSlot(null);
                setCustomerNote('');
                setSlots([]);

            } else {

                message.error(response.message || 'Booking failed');

            }

        } catch (error) {

            console.error('Error creating booking:', error);
            message.error('Unable to create booking. Please try again.');

        } finally {

            setSubmitting(false);

        }

    };

    // Initial loading
    if (loading) {

        return (
            <div style={{ textAlign: 'center', padding: '80px' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px' }}>
                    Loading booking information...
                </div>
            </div>
        );

    }

    return (

        <div style={{ padding: '24px' }}>

            <div style={{ marginBottom: '24px' }}>

                <Title level={2}>Book a Service</Title>

                <Text type="secondary">
                    Select your vehicle, service and preferred booking time.
                </Text>

            </div>

            {/* Booking Information */}

            <Card style={{ borderRadius: '12px' }}>

                {/* Vehicle Selection */}

                <Title level={4}>
                    <CarOutlined /> Select Your Vehicle
                </Title>

                <Select
                    placeholder="Select your vehicle"
                    style={{ width: '100%' }}
                    size="large"
                    value={vehicleId}
                    onChange={(value) => {
                        setVehicleId(value);
                        setSlots([]);
                        setSelectedSlot(null);
                    }}
                    options={vehicles.map((vehicle) => ({
                        value: vehicle.vehicleId,
                        label: `${vehicle.registrationNumber} - ${vehicle.brand} ${vehicle.model}`,
                    }))}
                />

                {vehicles.length === 0 && (
                    <Text type="danger">
                        You have not registered any vehicles. Please add a vehicle first.
                    </Text>
                )}

                <Divider />

                {/* Service Selection */}

                <Title level={4}>
                    <ToolOutlined /> Select Garage Service
                </Title>

                <Select
                    placeholder="Select garage service"
                    style={{ width: '100%' }}
                    size="large"
                    value={serviceId}
                    onChange={(value) => {
                        setServiceId(value);
                        setSlots([]);
                        setSelectedSlot(null);
                    }}
                    options={services.map((service) => ({
                        value: service.serviceId,
                        label: `${service.serviceName} - Rs. ${Number(service.price).toLocaleString('en-LK')}`,
                    }))}
                />

                <Divider />

                {/* Booking Date */}

                <Title level={4}>
                    <CalendarOutlined /> Select Booking Date
                </Title>

                <DatePicker
                    size="large"
                    style={{ width: '100%' }}
                    value={bookingDate}
                    format="YYYY-MM-DD"
                    disabledDate={(current) =>
                        current &&
                        current.startOf('day').isBefore(dayjs().startOf('day'))
                    }
                    onChange={(date) => {
                        setBookingDate(date);
                        setSlots([]);
                        setSelectedSlot(null);
                    }}
                />

                {/* Search Available Slots */}

                <Button
                    type="primary"
                    size="large"
                    block
                    style={{ marginTop: '20px' }}
                    loading={searchingSlots}
                    disabled={
                        !vehicleId ||
                        !serviceId ||
                        !bookingDate ||
                        vehicles.length === 0
                    }
                    onClick={handleSearchSlots}
                >
                    Check Available Time Slots
                </Button>

            </Card>

            {/* Available Slots */}

            {slots.length > 0 && (

                <Card
                    style={{
                        marginTop: '24px',
                        borderRadius: '12px',
                    }}
                >

                    <Title level={4}>
                        <ClockCircleOutlined /> Available Time Slots
                    </Title>

                    <Row gutter={[16, 16]}>

                        {slots.map((slot) => (

                            <Col
                                xs={24}
                                sm={12}
                                md={8}
                                key={slot.slotId}
                            >

                                <Card
                                    hoverable
                                    onClick={() => setSelectedSlot(slot)}
                                    style={{
                                        border:
                                            selectedSlot?.slotId === slot.slotId
                                                ? '2px solid #1677ff'
                                                : '1px solid #d9d9d9',

                                        borderRadius: '10px',
                                    }}
                                >

                                    <Title level={5}>
                                        {slot.startTime.slice(0, 5)} - {slot.endTime.slice(0, 5)}
                                    </Title>

                                    <Tag color="success">
                                        {slot.availableCapacity} spaces available
                                    </Tag>

                                    {selectedSlot?.slotId === slot.slotId && (
                                        <Tag color="blue">
                                            Selected
                                        </Tag>
                                    )}

                                </Card>

                            </Col>

                        ))}

                    </Row>

                    <Divider />

                    {/* Customer Note */}

                    <Title level={4}>
                        Additional Information
                    </Title>

                    <TextArea
                        rows={4}
                        maxLength={1000}
                        showCount
                        placeholder="Enter any additional information about your vehicle..."
                        value={customerNote}
                        onChange={(event) => setCustomerNote(event.target.value)}
                    />

                    {/* Confirm Booking */}

                    <Button
                        type="primary"
                        size="large"
                        block
                        style={{ marginTop: '20px' }}
                        disabled={!selectedSlot}
                        loading={submitting}
                        onClick={handleCreateBooking}
                    >
                        Confirm Booking
                    </Button>

                </Card>

            )}

            {/* Empty Slots */}

            {!searchingSlots &&
                !loading &&
                bookingDate &&
                slots.length === 0 && (

                    <div style={{ marginTop: '24px' }}>
                        <Empty description="No available time slots found. Check another date." />
                    </div>

                )}

        </div>

    );

};

export default Bookings;