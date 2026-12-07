import { Row, Col, Select, DatePicker } from "antd";
import SearchBar from "../common/SearchBar";

const { RangePicker } = DatePicker;

function BookingFilters({
    searchText,
    setSearchText,
    statusFilter,
    setStatusFilter,
    serviceTypeFilter,
    setServiceTypeFilter,
    dateRange,
    setDateRange,
    serviceTypes = [],
}) {
    return (
        <Row gutter={[12, 12]} align="middle">
            {/* Search */}
            <Col xs={24} sm={24} md={7} lg={7}>
                <SearchBar
                    placeholder="Search booking, customer, vehicle ID..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                />
            </Col>

            {/* Status Filter */}
            <Col xs={12} sm={8} md={5} lg={5}>
                <Select
                    placeholder="Status"
                    value={statusFilter === "ALL" ? undefined : statusFilter}
                    onChange={(value) => setStatusFilter(value || "ALL")}
                    allowClear
                    className="w-full"
                    size="large"
                    options={[
                        { label: "Pending", value: "PENDING" },
                        { label: "Confirmed", value: "CONFIRMED" },
                        { label: "Rejected", value: "REJECTED" },
                    ]}
                />
            </Col>

            {/* Service Type Filter */}
            <Col xs={12} sm={8} md={5} lg={5}>
                <Select
                    placeholder="Service Type"
                    value={
                        serviceTypeFilter === "ALL"
                            ? undefined
                            : serviceTypeFilter
                    }
                    onChange={(value) => setServiceTypeFilter(value || "ALL")}
                    allowClear
                    className="w-full"
                    size="large"
                    options={[
                        ...new Map(
                            serviceTypes.map((type) => [
                                type.serviceGroupId,
                                {
                                    label: type.serviceName,
                                    value: type.serviceGroupId,
                                },
                            ])
                        ).values(),
                    ]}
                />
            </Col>

            {/* Date Filter */}
            <Col xs={24} sm={8} md={7} lg={7}>
                <RangePicker
                    className="w-full"
                    size="large"
                    format="YYYY-MM-DD"
                    placeholder={["Start date", "End date"]}
                    value={dateRange}
                    onChange={(dates) => setDateRange(dates)}
                />
            </Col>
        </Row>
    );
}

export default BookingFilters;
