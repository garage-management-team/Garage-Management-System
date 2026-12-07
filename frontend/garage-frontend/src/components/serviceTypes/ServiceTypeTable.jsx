import { Button, Table, Tooltip, Switch, Tag } from "antd";
import { Clock, Pencil, Wrench } from "lucide-react";
import StatusBadge from "../common/StatusBadge";

function ServiceTypeTable({ serviceTypes, onEdit, onToggleStatus }) {
  const columns = [
    {
      title: "SERVICE NAME",
      dataIndex: "serviceName",
      key: "serviceName",
      width: 230,
      render: (name) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50">
            <Wrench size={18} className="text-violet-600" />
          </div>
          <span className="font-semibold text-gray-800">{name}</span>
        </div>
      ),
    },
    {
      title: "VERSION",
      dataIndex: "version",
      key: "version",
      width: 100,
      render: (version) => (
        <Tag className="!rounded-md !border-violet-200 !bg-violet-50 !font-medium !text-violet-700">
          v{version}
        </Tag>
      ),
    },
    {
      title: "DESCRIPTION",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      width: 300,
      render: (description) => (
        <span className="text-gray-500">{description}</span>
      ),
    },
    {
      title: "DURATION",
      dataIndex: "estimatedDurationMinutes",
      key: "duration",
      width: 130,
      render: (duration) => (
        <div className="flex items-center gap-2 text-gray-600">
          <Clock size={14} />
          <span>{duration} mins</span>
        </div>
      ),
    },
    {
      title: "PRICE (LKR)",
      dataIndex: "price",
      key: "price",
      width: 130,
      render: (price) => (
        <span className="font-semibold text-gray-800">
          {Number(price).toLocaleString("en-LK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "active",
      key: "status",
      width: 120,
      render: (active) => (
        <StatusBadge status={active ? "ACTIVE" : "INACTIVE"} />
      ),
    },
    {
      title: "ACTIONS",
      key: "actions",
      width: 120,
      align: "center",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-4">
          <Tooltip title="Edit Service Type">
            <Button
              type="text"
              icon={<Pencil size={16} />}
              onClick={() => onEdit(record)}
              className="!text-violet-600 hover:!bg-violet-50"
            />
          </Tooltip>

          <Tooltip title={record.active ? "Deactivate" : "Activate"}>
            <Switch
              checked={record.active}
              onChange={() => onToggleStatus(record)}
              size="small"
              className="!bg-gray-300 [&.ant-switch-checked]:!bg-violet-600"
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={serviceTypes}
      rowKey="serviceTypeId"
      pagination={{
        defaultPageSize: 5,
        showSizeChanger: true,
        pageSizeOptions: ["5", "10", "20"],
        showTotal: (total) => (
          <span className="text-gray-500">
            Total{" "}
            <span className="font-semibold text-violet-600">{total}</span>{" "}
            services
          </span>
        ),
      }}
      scroll={{ x: 1000 }}
      size="middle"
      className="service-type-table"
    />
  );
}

export default ServiceTypeTable;