import { useEffect, useState } from "react";
import {
    Row,
    Col,
    Button,
    Typography,
    Tag,
    Card,
    Spin,
    Alert,
    message,
} from "antd";

import {
    ArrowLeftOutlined,
    FileTextOutlined,
} from "@ant-design/icons";

import { useNavigate, useParams } from "react-router-dom";

import {
    getBookingById,
    confirmBooking,
    rejectBooking,
    getAvailableStaff,
    assignStaffToBooking,
} from "../../services/bookingService";

import BookingSummary from "../../components/bookings/BookingDetails/BookingSummary";
import CustomerInformation from "../../components/bookings/BookingDetails/CustomerInformation";
import VehicleInformation from "../../components/bookings/BookingDetails/VehicleInformation";
import ServiceInformation from "../../components/bookings/BookingDetails/ServiceInformation";
import AssignGarageStaff from "../../components/bookings/BookingDetails/AssignGarageStaff";
import BookingActions from "../../components/bookings/BookingDetails/BookingActions";

const { Text } = Typography;

function BookingDetails() {
    const navigate = useNavigate();
    const { bookingId } = useParams();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const [staffList, setStaffList] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState(null);

    const [staffLoading, setStaffLoading] = useState(false);
    const [assignLoading, setAssignLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // Fetch booking details
    useEffect(() => {
        const fetchBookingDetails = async () => {
            setLoading(true);
            setError(false);

            try {
                const response = await getBookingById(bookingId);

                const bookingData = response?.data || response;

                setBooking(bookingData);
            } catch (err) {
                console.error("Error fetching booking details:", err);

                message.error(
                    err.response?.data?.message ||
                    "Failed to load booking details."
                );

                setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (bookingId) {
            fetchBookingDetails();
        }
    }, [bookingId]);

    // Fetch available garage staff
    useEffect(() => {
        const fetchAvailableStaff = async () => {
            if (!bookingId || booking?.bookingStatus !== "PENDING") {
                return;
            }

            setStaffLoading(true);

            try {
                const response = await getAvailableStaff(bookingId);

                const availableStaff = response?.data || response;

                setStaffList(
                    Array.isArray(availableStaff) ? availableStaff : []
                );
            } catch (err) {
                console.error("Error fetching available staff:", err);

                message.error(
                    err.response?.data?.message ||
                    "Failed to load available garage staff."
                );
            } finally {
                setStaffLoading(false);
            }
        };

        fetchAvailableStaff();
    }, [bookingId, booking?.bookingStatus]);

    // Handle staff selection
    const handleStaffChange = (staffId) => {
        setSelectedStaff(staffId);
    };

    // Assign garage staff
    const handleAssignStaff = async () => {
        if (!selectedStaff) {
            message.warning("Please select a garage staff member.");
            return;
        }

        try {
            setAssignLoading(true);

            const response = await assignStaffToBooking(
                bookingId,
                selectedStaff
            );

            const updatedBooking = response?.data || response;

            if (updatedBooking?.bookingId) {
                setBooking(updatedBooking);
            } else {
                const selectedStaffDetails = staffList.find(
                    (staff) => staff.staffId === selectedStaff
                );

                setBooking((previousBooking) => ({
                    ...previousBooking,
                    staffId: selectedStaff,
                    staffName: selectedStaffDetails?.fullName,
                }));
            }

            message.success("Garage staff assigned successfully!");

            setSelectedStaff(null);
        } catch (err) {
            console.error("Error assigning garage staff:", err);

            message.error(
                err.response?.data?.message ||
                "Failed to assign garage staff."
            );
        } finally {
            setAssignLoading(false);
        }
    };

    // Confirm booking
    const handleConfirmBooking = async () => {
        try {
            setActionLoading(true);

            const response = await confirmBooking(bookingId);

            const updatedBooking = response?.data || response;

            setBooking(updatedBooking);

            message.success("Booking confirmed successfully!");
        } catch (err) {
            console.error("Error confirming booking:", err);

            message.error(
                err.response?.data?.message ||
                "Failed to confirm booking."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Reject booking
    const handleRejectBooking = async (rejectionReason) => {
        try {
            setActionLoading(true);

            const response = await rejectBooking(
                bookingId,
                rejectionReason
            );

            const updatedBooking = response?.data || response;

            setBooking(updatedBooking);

            message.success("Booking rejected successfully!");
        } catch (err) {
            console.error("Error rejecting booking:", err);

            message.error(
                err.response?.data?.message ||
                "Failed to reject booking."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Navigate back to bookings
    const handleCancel = () => {
        navigate("/bookings");
    };

    // Loading state
    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <Spin size="large" tip="Loading booking details..." />
            </div>
        );
    }

    // Error state
    if (error || !booking) {
        return (
            <div className="space-y-6">
                <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={handleCancel}
                >
                    Back to Bookings
                </Button>

                <Alert
                    message="Booking details could not be loaded"
                    description="Please try again or return to the bookings page."
                    type="error"
                    showIcon
                />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={handleCancel}
                        className="!h-12 !w-12 !rounded-xl"
                    />
                </div>

                <Tag
                    color={
                        booking.bookingStatus === "CONFIRMED"
                            ? "green"
                            : booking.bookingStatus === "REJECTED"
                                ? "red"
                                : "orange"
                    }
                    className="!rounded-full !px-5 !py-2 !text-sm !font-semibold"
                >
                    {booking.bookingStatus}
                </Tag>
            </div>

            {/* Booking Summary */}
            <BookingSummary booking={booking} />

            {/* Customer and Vehicle Information */}
            <Row gutter={[24, 24]}>
                <Col xs={24} lg={12}>
                    <CustomerInformation customer={booking.customer} />
                </Col>

                <Col xs={24} lg={12}>
                    <VehicleInformation vehicle={booking.vehicle} />
                </Col>
            </Row>

            {/* Service and Staff */}
            <Row gutter={[24, 24]}>
                <Col xs={24} lg={12}>
                    <ServiceInformation slot={booking.slot} />
                </Col>

                <Col xs={24} lg={12}>
                    {booking.bookingStatus === "PENDING" ? (
                        <AssignGarageStaff
                            staffList={staffList}
                            selectedStaff={selectedStaff}
                            onStaffChange={handleStaffChange}
                            onAssign={handleAssignStaff}
                            loading={assignLoading || staffLoading}
                        />
                    ) : (
                        <Card
                            title="Assigned Garage Staff"
                            className="!rounded-2xl !shadow-sm !border-gray-100"
                        >
                            <Text strong>
                                {booking.staffName || "No staff assigned"}
                            </Text>
                        </Card>
                    )}
                </Col>
            </Row>

            {/* Additional Notes */}
            <Card
                title={
                    <div className="flex items-center gap-3">
                        <FileTextOutlined className="!text-purple-600 !text-lg" />
                        <span className="font-semibold">
                            Additional Notes
                        </span>
                    </div>
                }
                className="!rounded-2xl !shadow-sm !border-gray-100"
                bodyStyle={{ padding: "24px" }}
            >
                <div className="rounded-xl bg-gray-50 p-6 min-h-[100px]">
                    <Text className="!text-gray-700">
                        {booking.customerNote ||
                            "No additional notes provided."}
                    </Text>
                </div>
            </Card>

            {/* Booking Actions */}
            <BookingActions
                bookingStatus={booking.bookingStatus}
                onConfirm={handleConfirmBooking}
                onReject={handleRejectBooking}
                loading={actionLoading}
            />
        </div>
    );
}

export default BookingDetails;