import { Card, Select, Button, Typography, Empty } from "antd";
import { TeamOutlined, UserAddOutlined } from "@ant-design/icons";

const { Text } = Typography;

function AssignGarageStaff({
  staffList = [],
  selectedStaff,
  onStaffChange,
  onAssign,
  loading = false,
}) {
  const hasStaff = staffList.length > 0;

  return (
    <Card
      title={
        <div className="flex items-center gap-3">
          <TeamOutlined className="text-lg text-green-600" />
          <span className="text-base font-semibold">
            Assign Garage Staff
          </span>
        </div>
      }
      className="h-full rounded-2xl border border-gray-100 shadow-sm"
    >
      <div className="flex flex-col gap-5">
        <div className="rounded-xl bg-green-50 p-5">
          <div className="mb-2 flex items-center gap-2">
            <UserAddOutlined className="text-green-600" />

            <Text strong className="!text-gray-800">
              Staff Assignment
            </Text>
          </div>

          <Text type="secondary" className="!text-sm">
            Select a garage staff member responsible for this booking.
          </Text>
        </div>

        <div className="flex flex-col gap-2">
          <Text strong className="text-sm">
            Garage Staff Member
          </Text>

          <Select
            size="large"
            className="w-full"
            placeholder={
              loading && !hasStaff
                ? "Loading available staff..."
                : "Select Garage Staff"
            }
            value={selectedStaff}
            onChange={onStaffChange}
            loading={loading && !hasStaff}
            disabled={loading || !hasStaff}
            notFoundContent={
              !loading ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No available garage staff"
                />
              ) : null
            }
            options={staffList.map((staff) => ({
              label: staff.fullName,
              value: staff.staffId,
            }))}
          />
        </div>

        <Button
          type="primary"
          size="large"
          icon={<UserAddOutlined />}
          onClick={onAssign}
          loading={loading}
          disabled={!selectedStaff || loading}
          className="!h-11 !w-full !rounded-lg"
        >
          Assign Staff
        </Button>
      </div>
    </Card>
  );
}

export default AssignGarageStaff;