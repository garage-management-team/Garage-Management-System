import { Tag } from "antd";

function StatusBadge({ status }) {
  const statusConfig = {
    PENDING: {
      color: "orange",
      label: "Pending",
    },
    CONFIRMED: {
      color: "green",
      label: "Confirmed",
    },
    REJECTED: {
      color: "red",
      label: "Rejected",
    },
    COMPLETED: {
      color: "blue",
      label: "Completed",
    },
    PROCESSING: {
      color: "processing",
      label: "Processing",
    },
  };

  const normalizedStatus = status?.toUpperCase();

  const config = statusConfig[normalizedStatus] || {
    color: "default",
    label: status || "Unknown",
  };

  return (
    <Tag color={config.color} className="!rounded-full !px-3 !py-1">
      {config.label}
    </Tag>
  );
}

export default StatusBadge;