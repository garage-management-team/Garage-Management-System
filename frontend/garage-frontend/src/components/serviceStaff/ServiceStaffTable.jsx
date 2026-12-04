import { Table, Tag, Button, Space } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

function ServiceStaffTable({ staff, loading }) {
  const columns = [
    {
      title: "Staff Name",
      dataIndex: "fullName",
      key: "fullName",
    },
    {
      title: "Specialization",
      dataIndex: "specialization",
      key: "specialization",
      render: (specialization) => specialization || "N/A",
    },
    {
      title: "Phone",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      render: (phoneNumber) => phoneNumber || "N/A",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Status",
      dataIndex: "active",
      key: "active",
      render: (active) =>
        active ? (
          <Tag color="green">Active</Tag>
        ) : (
          <Tag color="red">Inactive</Tag>
        ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            disabled
          />
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            disabled
          />
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={staff}
      loading={loading}
      rowKey="staffId"
      scroll={{ x: 1000 }}
      pagination={{ pageSize: 8 }}
    />
  );
}

export default ServiceStaffTable;