import { Card, Table, Button } from "antd";
import { ArrowRight, List } from "lucide-react";
import { useNavigate } from "react-router-dom";

import StatusBadge from "../common/StatusBadge";

const columns = [
  {
    title: "Booking ID",
    dataIndex: "bookingId",
    key: "bookingId",
    render: (text) => (
      <span className="font-medium text-gray-900">{text}</span>
    ),
  },
  {
    title: "Service",
    dataIndex: "serviceName",
    key: "serviceName",
  },
  {
    title: "Date",
    dataIndex: "slotDate",
    key: "slotDate",
  },
  {
    title: "Start Time",
    dataIndex: "startTime",
    key: "startTime",
  },
  {
    title: "Status",
    dataIndex: "bookingStatus",
    key: "bookingStatus",
    render: (status) => <StatusBadge status={status} />,
  },
];

function RecentBookings({ recentBookings = [] }) {
  const navigate = useNavigate();

  return (
    <Card className="!rounded-xl !shadow-sm !border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <List size={23} className="text-[#6338D8]" />

          <h2 className="text-lg font-semibold text-gray-900">
            Recent Bookings
          </h2>
        </div>

        <Button
          type="link"
          onClick={() => navigate("/bookings")}
          className="!text-[#6338D8] !font-medium"
        >
          View All <ArrowRight size={16} />
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={recentBookings}
        rowKey="bookingId"
        pagination={false}
        size="middle"
        scroll={{ x: 750 }}
        locale={{
          emptyText: "No recent bookings available",
        }}
      />
    </Card>
  );
}

export default RecentBookings;