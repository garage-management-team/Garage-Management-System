import { Table, Button, Tooltip } from "antd";
import { Eye } from "lucide-react";

import StatusBadge from "../common/StatusBadge";

function BookingTable({
    bookings = [],
    loading = false,
    onViewDetails,
}) {
    const columns = [
        {
            title: "Booking ID",
            dataIndex: "bookingId",
            key: "bookingId",
            render: (id) => (
                <span className="font-medium text-gray-800">
                    {id ? `${id.substring(0, 8)}...` : "-"}
                </span>
            ),
        },
        {
            title: "Customer ID",
            dataIndex: "customerId",
            key: "customerId",
            render: (id) => (
                <span className="text-gray-600">
                    {id ? `${id.substring(0, 8)}...` : "-"}
                </span>
            ),
        },
        {
            title: "Vehicle ID",
            dataIndex: "vehicleId",
            key: "vehicleId",
            render: (id) => (
                <span className="text-gray-600">
                    {id ? `${id.substring(0, 8)}...` : "-"}
                </span>
            ),
        },
        {
            title: "Service Type",
            key: "serviceType",
            render: (_, record) => {
                console.log("Booking record:", record);

                return (
                    <span className="font-medium text-gray-700">
                        {record.slot?.serviceName ||
                            record.slot?.serviceTypeName ||
                            "-"}
                    </span>
                );
            },
        },
        {
            title: "Appointment",
            key: "appointment",
            render: (_, record) => (
                <div>
                    <p className="font-medium text-gray-700">
                        {record.slot?.slotDate || "-"}
                    </p>
                    <p className="text-xs text-gray-500">
                        {record.slot?.startTime || "-"} -{" "}
                        {record.slot?.endTime || "-"}
                    </p>
                </div>
            ),
        },
        {
            title: "Staff",
            key: "staff",
            render: (_, record) => (
                <span className="text-gray-600">
                    {record.staffName || "-"}
                </span>
            ),
        },
        {
            title: "Status",
            dataIndex: "bookingStatus",
            key: "bookingStatus",
            render: (status) => <StatusBadge status={status} />,
        },
        {
            title: "Actions",
            key: "actions",
            align: "center",
            render: (_, record) => (
                <Tooltip title="View Booking Details">
                    <Button
                        type="text"
                        icon={<Eye size={18} />}
                        onClick={() => onViewDetails?.(record)}
                        className="!text-[#6338D8]"
                    />
                </Tooltip>
            ),
        },
    ];

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <Table
                columns={columns}
                dataSource={bookings}
                rowKey="bookingId"
                loading={loading}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    pageSizeOptions: ["5", "10", "20", "50"],
                    showTotal: (total) => `Total ${total} bookings`,
                }}
                scroll={{ x: 1100 }}
            />
        </div>
    );
}

export default BookingTable;
