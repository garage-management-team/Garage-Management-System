import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, message } from "antd";

import api from "../../services/api";

import BookingStats from "../../components/bookings/BookingStats";
import BookingFilters from "../../components/bookings/BookingFilters";
import BookingTable from "../../components/bookings/BookingTable";

function Bookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("ALL");
  const [dateRange, setDateRange] = useState(null);

  // Fetch bookings and active service types
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        const [bookingsResponse, serviceTypesResponse] =
          await Promise.all([
            api.get("/bookings"),
            api.get("/service-types"),
          ]);

        // Fetch bookings
        const bookingsData = Array.isArray(bookingsResponse.data)
          ? bookingsResponse.data
          : bookingsResponse.data?.data || [];

        setBookings(bookingsData);

        // Fetch only active service types
        const serviceTypesData = Array.isArray(
          serviceTypesResponse.data
        )
          ? serviceTypesResponse.data
          : serviceTypesResponse.data?.data || [];

        setServiceTypes(serviceTypesData);
        
      } catch (error) {
        console.error("Error fetching bookings:", error);

        message.error("Failed to load bookings. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Apply frontend filters
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const searchValue = searchText.toLowerCase();

      const matchesSearch =
        booking.bookingId?.toLowerCase().includes(searchValue) ||
        booking.customerId?.toLowerCase().includes(searchValue) ||
        booking.vehicleId?.toLowerCase().includes(searchValue) ||
        booking.slot?.serviceName?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" ||
        booking.bookingStatus === statusFilter;
        

      const matchesServiceType =
        serviceTypeFilter === "ALL" ||
        booking.slot?.serviceGroupId === serviceTypeFilter;
      let matchesDate = true;

      if (dateRange && dateRange[0] && dateRange[1]) {
        const bookingDate = booking.slot?.slotDate;

        const startDate = dateRange[0].format("YYYY-MM-DD");
        const endDate = dateRange[1].format("YYYY-MM-DD");

        matchesDate =
          bookingDate >= startDate && bookingDate <= endDate;
      }

      return (
        matchesSearch &&
        matchesStatus &&
        matchesServiceType &&
        matchesDate
      );
    });
  }, [
    bookings,
    searchText,
    statusFilter,
    serviceTypeFilter,
    dateRange,
  ]);

  // Reset filters
  const handleResetFilters = () => {
    setSearchText("");
    setStatusFilter("ALL");
    setServiceTypeFilter("ALL");
    setDateRange(null);
  };

  // View booking details
  const handleViewDetails = (booking) => {
    navigate(`/bookings/${booking.bookingId}`);
  };

  return (
    <div className="space-y-6">
      {/* Booking Statistics */}
      <BookingStats bookings={bookings} />

      {/* Filters */}
      <Card className="!rounded-xl !shadow-sm !border-gray-100">
        <BookingFilters
          searchText={searchText}
          setSearchText={setSearchText}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          serviceTypeFilter={serviceTypeFilter}
          setServiceTypeFilter={setServiceTypeFilter}
          dateRange={dateRange}
          setDateRange={setDateRange}
          serviceTypes={serviceTypes}
          onReset={handleResetFilters}
        />
      </Card>

      {/* Bookings Table */}
      <BookingTable
        bookings={filteredBookings}
        loading={loading}
        onViewDetails={handleViewDetails}
      />
    </div>
  );
}

export default Bookings;