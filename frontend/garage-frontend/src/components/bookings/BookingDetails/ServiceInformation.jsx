import { Card, Typography, Row, Col, Divider } from "antd";
import { ToolOutlined, ClockCircleOutlined, DollarOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

function ServiceInformation({ slot }) {
  return (
    <Card
      title={
        <div className="flex items-center gap-3">
          <ToolOutlined className="text-lg text-orange-500" />
          <span className="text-base font-semibold">
            Service Information
          </span>
        </div>
      }
      className="h-full rounded-2xl border border-gray-100 shadow-sm"
    >
      <div className="flex flex-col gap-5">
        {/* Service Name and Description */}
        <div className="rounded-xl bg-orange-50 p-5">
          <Title level={4} className="!mb-2 !text-gray-800">
            {slot?.serviceName || "-"}
          </Title>

          <Text type="secondary" className="!text-sm">
            {slot?.description || "No service description available"}
          </Text>
        </div>

        {/* Duration and Price */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <div className="flex h-full flex-col gap-3 rounded-xl border border-gray-100 bg-white p-5">
              <div className="flex items-center gap-2">
                <ClockCircleOutlined className="text-lg text-blue-500" />
                <Text type="secondary" className="text-sm">
                  Estimated Duration
                </Text>
              </div>

              <Title level={4} className="!mb-0 !text-gray-800">
                {slot?.estimatedDurationMinutes
                  ? `${slot.estimatedDurationMinutes} minutes`
                  : "-"}
              </Title>
            </div>
          </Col>

          <Col xs={24} sm={12}>
            <div className="flex h-full flex-col gap-3 rounded-xl border border-gray-100 bg-white p-5">
              <div className="flex items-center gap-2">
                <DollarOutlined className="text-lg text-green-600" />
                <Text type="secondary" className="text-sm">
                  Service Price
                </Text>
              </div>

              <Title level={4} className="!mb-0 !text-green-600">
                {slot?.price != null ? `Rs. ${slot.price}` : "-"}
              </Title>
            </div>
          </Col>
        </Row>
      </div>
    </Card>
  );
}

export default ServiceInformation;