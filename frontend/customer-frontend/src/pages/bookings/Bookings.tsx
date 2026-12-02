
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
    Card,
    Row,
    Col,
    Typography,
    Button,
    DatePicker,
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
    CheckCircleFilled,
    ArrowLeftOutlined,
    ArrowRightOutlined,
    DollarOutlined,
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

const steps = [
    'Select Vehicle',
    'Select Service',
    'Select Date',
    'Choose Slot & Book',
];

const Bookings = () => {

    // Read service ID from URL
    const [searchParams] = useSearchParams();
    const selectedServiceId = searchParams.get('serviceId');

    // Data states
    const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
    const [services, setServices] = useState<GarageService[]>([]);
    const [slots, setSlots] = useState<AvailableSlotResponse[]>([]);

    // Existing booking form states
    const [vehicleId, setVehicleId] = useState<string>();
    const [serviceId, setServiceId] = useState<string>();
    const [bookingDate, setBookingDate] = useState<Dayjs | null>(null);
    const [selectedSlot, setSelectedSlot] =
        useState<AvailableSlotResponse | null>(null);
    const [customerNote, setCustomerNote] = useState('');

    // Wizard state
    const [currentStep, setCurrentStep] = useState(1);

    // Loading states
    const [loading, setLoading] = useState(true);
    const [searchingSlots, setSearchingSlots] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // ==========================================
    // LOAD VEHICLES AND SERVICES
    // ==========================================

    useEffect(() => {

        const loadData = async () => {

            try {

                setLoading(true);

                const [vehicleResponse, serviceResponse] =
                    await Promise.all([
                        getMyVehicles(),
                        getActiveServices(),
                    ]);

                const vehicleData = vehicleResponse.data || [];
                const serviceData = serviceResponse.data || [];

                setVehicles(vehicleData);
                setServices(serviceData);

                // Automatically select service from Services page
                if (selectedServiceId) {

                    const serviceExists = serviceData.some(
                        (service: GarageService) =>
                            service.serviceId === selectedServiceId
                    );

                    if (serviceExists) {
                        setServiceId(selectedServiceId);
                    } else {
                        message.warning('Selected service is not available');
                    }

                }

            } catch (error) {

                console.error('Loading error:', error);
                message.error('Failed to load booking information');

            } finally {

                setLoading(false);

            }

        };

        loadData();

    }, [selectedServiceId]);

    // ==========================================
    // STEP 1 - SELECT VEHICLE
    // ==========================================

    const handleVehicleSelect = (id: string) => {

        setVehicleId(id);

    };

    // ==========================================
    // STEP 2 - SELECT SERVICE
    // ==========================================

    const handleServiceSelect = (id: string) => {

        setServiceId(id);

    };

    // ==========================================
    // STEP 4 - FETCH AVAILABLE SLOTS
    // ==========================================

    const fetchAvailableSlots = async (): Promise<boolean> => {

        if (!vehicleId || !serviceId || !bookingDate) {
            message.warning('Please complete all booking details');
            return false;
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

            setSlots(response.data || []);

            return true;

        } catch (error) {

            console.error('Available slots error:', error);

            message.error('Failed to retrieve available slots');

            return false;

        } finally {

            setSearchingSlots(false);

        }

    };

    // ==========================================
    // NEXT STEP
    // ==========================================

    const handleNext = async () => {

        // Step 1 validation
        if (currentStep === 1) {

            if (!vehicleId) {
                message.warning('Please select your vehicle');
                return;
            }

            setCurrentStep(2);
            return;

        }

        // Step 2 validation
        if (currentStep === 2) {

            if (!serviceId) {
                message.warning('Please select a garage service');
                return;
            }

            setCurrentStep(3);
            return;

        }

        // Step 3 validation
        if (currentStep === 3) {

            if (!bookingDate) {
                message.warning('Please select a booking date');
                return;
            }

            const success = await fetchAvailableSlots();

            if (success) {
                setCurrentStep(4);
            }

        }

    };

    // ==========================================
    // PREVIOUS STEP
    // ==========================================

    const handleBack = () => {

        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }

    };

    // ==========================================
    // CANCEL BOOKING
    // ==========================================

    const handleCancel = () => {

        setCurrentStep(1);

        setVehicleId(undefined);
        setServiceId(undefined);
        setBookingDate(null);
        setSelectedSlot(null);
        setCustomerNote('');

        setSlots([]);

        message.info('Booking process cancelled');

    };

    // ==========================================
    // CREATE BOOKING
    // ==========================================

    const handleCreateBooking = async () => {

        if (!vehicleId || !serviceId || !bookingDate || !selectedSlot) {

            message.warning('Please complete all booking details');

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

                // Reset form
                setCurrentStep(1);

                setVehicleId(undefined);
                setServiceId(undefined);
                setBookingDate(null);
                setSelectedSlot(null);
                setCustomerNote('');

                setSlots([]);

            } else {

                message.error(response.message || 'Booking failed');

            }

        } catch (error: any) {

            console.error('Booking creation error:', error);

            message.error(
                error.response?.data?.message ||
                'Unable to create booking'
            );

        } finally {

            setSubmitting(false);

        }

    };

    // ==========================================
    // LOADING SCREEN
    // ==========================================

    if (loading) {

        return (
            <div style={{ textAlign: 'center', padding: '100px' }}>
                <Spin size="large" />
                <div style={{ marginTop: 16 }}>
                    Loading booking information...
                </div>
            </div>
        );

    }

    // ==========================================
    // SELECTED DATA
    // ==========================================

    const selectedVehicle = vehicles.find(
        (vehicle) => vehicle.vehicleId === vehicleId
    );

    const selectedService = services.find(
        (service) => service.serviceId === serviceId
    );

    // ==========================================
    // PROGRESS TRACKER
    // ==========================================

    const renderProgress = () => (

        <div
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                width: '100%',
                margin: '35px 0 45px',
            }}
        >

            {steps.map((step, index) => {

                const stepNumber = index + 1;
                const completed = stepNumber < currentStep;
                const active = stepNumber === currentStep;

                return (

                    <div
                        key={step}
                        style={{
                            flex: 1,
                            position: 'relative',
                            textAlign: 'center',
                        }}
                    >

                        {/* Connecting line */}

                        {index !== steps.length - 1 && (

                            <div
                                style={{
                                    position: 'absolute',
                                    height: 3,
                                    background:
                                        stepNumber < currentStep
                                            ? '#155eef'
                                            : '#d9e0eb',
                                    top: 31,
                                    left: '50%',
                                    width: '100%',
                                    zIndex: 0,
                                }}
                            />

                        )}

                        {/* Step circle */}

                        <div
                            style={{
                                width: 64,
                                height: 64,
                                borderRadius: '50%',
                                margin: '0 auto',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                position: 'relative',
                                zIndex: 1,

                                background:
                                    active || completed
                                        ? '#155eef'
                                        : '#ffffff',

                                color:
                                    active || completed
                                        ? '#ffffff'
                                        : '#475467',

                                border:
                                    active || completed
                                        ? '2px solid #155eef'
                                        : '2px solid #98a2b3',

                                fontSize: 24,
                                fontWeight: 700,
                            }}
                        >

                            {completed ? (
                                <CheckCircleFilled />
                            ) : (
                                stepNumber
                            )}

                        </div>

                        {/* Step label */}

                        <div
                            style={{
                                marginTop: 12,
                                fontWeight: active ? 700 : 500,
                                color: active ? '#155eef' : '#344054',
                                fontSize: 14,
                            }}
                        >
                            {step}
                        </div>

                    </div>

                );

            })}

        </div>

    );

    // ==========================================
    // MAIN UI
    // ==========================================

    return (

        <div style={{ padding: 24 }}>

            {/* Page Header */}

            <div>

                <Title level={2}>
                    <CalendarOutlined
                        style={{
                            color: '#155eef',
                            marginRight: 12,
                        }}
                    />

                    Book a Service
                </Title>

                <Text type="secondary">
                    Schedule a garage service for your vehicle in a few simple steps.
                </Text>

            </div>

            {/* Progress Tracker */}

            {renderProgress()}

            {/* Main Booking Card */}

            <Card
                style={{
                    borderRadius: 14,
                    boxShadow: '0 4px 15px rgba(16,24,40,0.06)',
                    minHeight: 450,
                }}
                styles={{
                    body: {
                        padding: 24,
                    },
                }}
            >

                {/* ================================= */}
                {/* STEP 1 - VEHICLE SELECTION */}
                {/* ================================= */}

                {currentStep === 1 && (

                    <>

                        <div
                            style={{
                                background: '#eaf2ff',
                                padding: 20,
                                borderRadius: 10,
                                marginBottom: 25,
                            }}
                        >

                            <Title level={3} style={{ color: '#155eef', margin: 0 }}>
                                Step 1: Select Your Vehicle
                            </Title>

                            <Text>
                                Choose the vehicle you want to book a service for.
                            </Text>

                        </div>

                        {vehicles.length === 0 ? (

                            <Empty
                                description="You have not registered any vehicles"
                            />

                        ) : (

                            <Row gutter={[20, 20]}>

                                {vehicles.map((vehicle) => {

                                    const isSelected =
                                        vehicleId === vehicle.vehicleId;

                                    return (

                                        <Col
                                            xs={24}
                                            sm={12}
                                            lg={8}
                                            key={vehicle.vehicleId}
                                        >

                                            <Card
                                                hoverable
                                                onClick={() =>
                                                    handleVehicleSelect(vehicle.vehicleId)
                                                }
                                                style={{
                                                    height: '100%',
                                                    textAlign: 'center',
                                                    borderRadius: 12,

                                                    border: isSelected
                                                        ? '2px solid #155eef'
                                                        : '1px solid #d9e0eb',

                                                    background: isSelected
                                                        ? '#f0f6ff'
                                                        : '#ffffff',
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        fontSize: 55,
                                                        color: '#155eef',
                                                        marginBottom: 10,
                                                    }}
                                                >
                                                    <CarOutlined />
                                                </div>

                                                {isSelected && (

                                                    <Tag color="blue">
                                                        <CheckCircleFilled /> Selected
                                                    </Tag>

                                                )}

                                                <Title level={4}>
                                                    {vehicle.brand} {vehicle.model}
                                                </Title>

                                                <Text type="secondary">
                                                    {vehicle.registrationNumber}
                                                </Text>

                                                <div style={{ marginTop: 10 }}>
                                                    <Text>
                                                        Year: {vehicle.manufactureYear}
                                                    </Text>
                                                </div>

                                                {vehicle.color && (
                                                    <div>
                                                        <Text type="secondary">
                                                            Color: {vehicle.color}
                                                        </Text>
                                                    </div>
                                                )}

                                            </Card>

                                        </Col>

                                    );

                                })}

                            </Row>

                        )}

                    </>

                )}

                {/* ================================= */}
                {/* STEP 2 - SERVICE SELECTION */}
                {/* ================================= */}

                {currentStep === 2 && (

                    <>

                        <div
                            style={{
                                background: '#eaf2ff',
                                padding: 20,
                                borderRadius: 10,
                                marginBottom: 25,
                            }}
                        >

                            <Title level={3} style={{ color: '#155eef', margin: 0 }}>
                                Step 2: Select Service
                            </Title>

                            <Text>
                                Choose the service you want for your vehicle.
                            </Text>

                        </div>

                        {services.length === 0 ? (

                            <Empty description="No garage services available" />

                        ) : (

                            <Row gutter={[20, 20]}>

                                {services.map((service) => {

                                    const isSelected =
                                        serviceId === service.serviceId;

                                    return (

                                        <Col
                                            xs={24}
                                            sm={12}
                                            lg={8}
                                            key={service.serviceId}
                                        >

                                            <Card
                                                hoverable
                                                onClick={() =>
                                                    handleServiceSelect(service.serviceId)
                                                }
                                                style={{
                                                    height: '100%',
                                                    borderRadius: 12,

                                                    border: isSelected
                                                        ? '2px solid #155eef'
                                                        : '1px solid #d9e0eb',

                                                    background: isSelected
                                                        ? '#f0f6ff'
                                                        : '#ffffff',
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                    }}
                                                >

                                                    <ToolOutlined
                                                        style={{
                                                            fontSize: 30,
                                                            color: '#155eef',
                                                        }}
                                                    />

                                                    {isSelected && (
                                                        <CheckCircleFilled
                                                            style={{
                                                                fontSize: 22,
                                                                color: '#155eef',
                                                            }}
                                                        />
                                                    )}

                                                </div>

                                                <Title level={4}>
                                                    {service.serviceName}
                                                </Title>

                                                <Text type="secondary">
                                                    {service.description || 'No description available'}
                                                </Text>

                                                <Divider />

                                                <Row justify="space-between">

                                                    <Col>
                                                        <Text>
                                                            <ClockCircleOutlined />{' '}
                                                            {service.estimatedDurationMinutes} mins
                                                        </Text>
                                                    </Col>

                                                    <Col>
                                                        <Text
                                                            strong
                                                            style={{
                                                                color: '#155eef',
                                                                fontSize: 16,
                                                            }}
                                                        >
                                                            <DollarOutlined />{' '}
                                                            Rs. {Number(service.price).toLocaleString('en-LK')}
                                                        </Text>
                                                    </Col>

                                                </Row>

                                            </Card>

                                        </Col>

                                    );

                                })}

                            </Row>

                        )}

                    </>

                )}

                {/* ================================= */}
                {/* STEP 3 - DATE SELECTION */}
                {/* ================================= */}

                {currentStep === 3 && (

                    <>

                        <div
                            style={{
                                background: '#eaf2ff',
                                padding: 20,
                                borderRadius: 10,
                                marginBottom: 25,
                            }}
                        >

                            <Title level={3} style={{ color: '#155eef', margin: 0 }}>
                                Step 3: Select Booking Date
                            </Title>

                            <Text>
                                Choose your preferred date for the garage service.
                            </Text>

                        </div>

                        <Row gutter={[30, 30]}>

                            <Col xs={24} md={14}>

                                <div
                                    style={{
                                        textAlign: 'center',
                                        padding: 30,
                                        border: '1px solid #e4e7ec',
                                        borderRadius: 12,
                                    }}
                                >

                                    <CalendarOutlined
                                        style={{
                                            fontSize: 45,
                                            color: '#155eef',
                                            marginBottom: 15,
                                        }}
                                    />

                                    <Title level={4}>
                                        Choose Your Date
                                    </Title>

                                    <DatePicker
                                        size="large"
                                        style={{ width: '100%' }}
                                        value={bookingDate}
                                        format="DD MMMM YYYY"
                                        placeholder="Select booking date"
                                        disabledDate={(current) =>
                                            current &&
                                            current.startOf('day').isBefore(
                                                dayjs().startOf('day')
                                            )
                                        }
                                        onChange={(date) => {

                                            setBookingDate(date);

                                            setSlots([]);
                                            setSelectedSlot(null);

                                        }}
                                    />

                                </div>

                            </Col>

                            <Col xs={24} md={10}>

                                <Card
                                    style={{
                                        background: '#f0f6ff',
                                        borderRadius: 12,
                                    }}
                                >

                                    <Title level={4}>
                                        Booking Summary
                                    </Title>

                                    <Divider />

                                    <Text type="secondary">
                                        Selected Vehicle
                                    </Text>

                                    <Title level={5}>
                                        {selectedVehicle
                                            ? `${selectedVehicle.brand} ${selectedVehicle.model}`
                                            : 'Not selected'}
                                    </Title>

                                    <Text type="secondary">
                                        Selected Service
                                    </Text>

                                    <Title level={5}>
                                        {selectedService?.serviceName || 'Not selected'}
                                    </Title>

                                    <Text type="secondary">
                                        Booking Date
                                    </Text>

                                    <Title level={5} style={{ color: '#155eef' }}>
                                        {bookingDate
                                            ? bookingDate.format('DD MMMM YYYY')
                                            : 'Please select a date'}
                                    </Title>

                                </Card>

                            </Col>

                        </Row>

                    </>

                )}

                {/* ================================= */}
                {/* STEP 4 - SLOT SELECTION */}
                {/* ================================= */}

                {currentStep === 4 && (

                    <>

                        <div
                            style={{
                                background: '#eaf2ff',
                                padding: 20,
                                borderRadius: 10,
                                marginBottom: 25,
                            }}
                        >

                            <Title level={3} style={{ color: '#155eef', margin: 0 }}>
                                Step 4: Choose Slot & Book
                            </Title>

                            <Text>
                                Select an available time slot and confirm your booking.
                            </Text>

                        </div>

                        <Row gutter={[25, 25]}>

                            <Col xs={24} lg={15}>

                                <Title level={4}>
                                    <ClockCircleOutlined /> Available Time Slots
                                </Title>

                                <div style={{ marginBottom: 20 }}>

                                    <Tag color="blue">
                                        <CalendarOutlined />{' '}
                                        {bookingDate?.format('DD MMM YYYY')}
                                    </Tag>

                                </div>

                                {searchingSlots ? (

                                    <div style={{ textAlign: 'center', padding: 50 }}>
                                        <Spin size="large" />
                                        <div style={{ marginTop: 15 }}>
                                            Checking available slots...
                                        </div>
                                    </div>

                                ) : slots.length === 0 ? (

                                    <Empty
                                        description={
                                            <div>
                                                <Title level={5}>
                                                    No Slots Available
                                                </Title>

                                                <Text type="secondary">
                                                    There are no available time slots for this date.
                                                    Please choose another date.
                                                </Text>
                                            </div>
                                        }
                                    >

                                        <Button
                                            type="primary"
                                            onClick={() => {
                                                setCurrentStep(3);
                                                setSelectedSlot(null);
                                                setSlots([]);
                                            }}
                                        >
                                            <CalendarOutlined /> Select Another Date
                                        </Button>

                                    </Empty>

                                ) : (

                                    <Row gutter={[12, 12]}>

                                        {slots.map((slot) => {

                                            const isSelected =
                                                selectedSlot?.slotId === slot.slotId;

                                            const isUnavailable =
                                                !slot.availableCapacity ||
                                                slot.availableCapacity <= 0;

                                            return (

                                                <Col
                                                    xs={12}
                                                    sm={8}
                                                    md={6}
                                                    key={slot.slotId}
                                                >

                                                    <Button
                                                        block
                                                        size="large"
                                                        disabled={isUnavailable}
                                                        onClick={() =>
                                                            setSelectedSlot(slot)
                                                        }
                                                        style={{
                                                            height: 55,

                                                            background: isSelected
                                                                ? '#155eef'
                                                                : '#ffffff',

                                                            color: isSelected
                                                                ? '#ffffff'
                                                                : '#155eef',

                                                            border: isSelected
                                                                ? '2px solid #155eef'
                                                                : '1px solid #155eef',

                                                            fontWeight: 600,
                                                        }}
                                                    >

                                                        {slot.startTime.slice(0, 5)}

                                                        {isSelected && (
                                                            <CheckCircleFilled
                                                                style={{ marginLeft: 5 }}
                                                            />
                                                        )}

                                                    </Button>

                                                    <div
                                                        style={{
                                                            textAlign: 'center',
                                                            marginTop: 5,
                                                        }}
                                                    >
                                                        <Text type="secondary" style={{ fontSize: 11 }}>
                                                            {isUnavailable
                                                                ? 'Unavailable'
                                                                : `${slot.availableCapacity} spaces`}
                                                        </Text>
                                                    </div>

                                                </Col>

                                            );

                                        })}

                                    </Row>

                                )}

                                <Divider />

                                <Title level={5}>
                                    Additional Information
                                </Title>

                                <TextArea
                                    rows={3}
                                    maxLength={1000}
                                    showCount
                                    placeholder="Enter additional information about your vehicle..."
                                    value={customerNote}
                                    onChange={(event) =>
                                        setCustomerNote(event.target.value)
                                    }
                                />

                            </Col>

                            {/* Booking Summary */}

                            <Col xs={24} lg={9}>

                                <Card
                                    style={{
                                        borderRadius: 12,
                                        background: '#f8faff',
                                    }}
                                >

                                    <Title level={4}>
                                        Booking Summary
                                    </Title>

                                    <Divider />

                                    <Text type="secondary">
                                        Vehicle
                                    </Text>

                                    <Title level={5}>
                                        {selectedVehicle
                                            ? `${selectedVehicle.brand} ${selectedVehicle.model}`
                                            : '-'}
                                    </Title>

                                    <Text type="secondary">
                                        Service
                                    </Text>

                                    <Title level={5}>
                                        {selectedService?.serviceName || '-'}
                                    </Title>

                                    <Text type="secondary">
                                        Date
                                    </Text>

                                    <Title level={5}>
                                        {bookingDate?.format('DD MMMM YYYY')}
                                    </Title>

                                    <Text type="secondary">
                                        Selected Time
                                    </Text>

                                    <Title level={5} style={{ color: '#155eef' }}>
                                        {selectedSlot
                                            ? `${selectedSlot.startTime.slice(0, 5)} - ${selectedSlot.endTime.slice(0, 5)}`
                                            : 'Not selected'}
                                    </Title>

                                    <Divider />

                                    <Text type="secondary">
                                        Service Price
                                    </Text>

                                    <Title level={3} style={{ color: '#155eef' }}>
                                        Rs. {Number(selectedService?.price || 0).toLocaleString('en-LK')}
                                    </Title>

                                </Card>

                            </Col>

                        </Row>

                    </>

                )}

                {/* ================================= */}
                {/* FOOTER BUTTONS */}
                {/* ================================= */}

                <Divider style={{ marginTop: 35 }} />

                <Row
                    justify="space-between"
                    align="middle"
                    gutter={[12, 12]}
                >

                    <Col>

                        {currentStep > 1 && (

                            <Button
                                size="large"
                                icon={<ArrowLeftOutlined />}
                                onClick={handleBack}
                            >
                                Back
                            </Button>

                        )}

                    </Col>

                    <Col>

                        <Row gutter={10}>

                            <Col>

                                <Button
                                    size="large"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </Button>

                            </Col>

                            <Col>

                                {currentStep < 4 ? (

                                    <Button
                                        type="primary"
                                        size="large"
                                        icon={<ArrowRightOutlined />}
                                        iconPlacement="end"
                                        loading={searchingSlots}
                                        onClick={handleNext}
                                    >
                                        Next
                                    </Button>

                                ) : (

                                    <Button
                                        type="primary"
                                        size="large"
                                        icon={<CalendarOutlined />}
                                        loading={submitting}
                                        disabled={!selectedSlot || slots.length === 0}
                                        onClick={handleCreateBooking}
                                    >
                                        Book Appointment
                                    </Button>

                                )}

                            </Col>

                        </Row>

                    </Col>

                </Row>

            </Card>

        </div>

    );

};

export default Bookings