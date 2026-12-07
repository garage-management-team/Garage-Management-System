import { Card, Row, Col, Typography } from "antd";
import { CarOutlined } from "@ant-design/icons";

const { Text } = Typography;

function VehicleInformation({ vehicle }) {
  const details = [
    {
      label: "Registration Number",
      value: vehicle?.registrationNumber,
    },
    {
      label: "Vehicle Type",
      value: vehicle?.vehicleType,
    },
   
    { label: "Model", value: vehicle?.model },
    
    
    {
      label: "Manufacture Year",
      value: vehicle?.manufactureYear,
    },
  ];

  return (
    <Card
      title={
        <div className="flex items-center gap-3">
          <CarOutlined className="text-lg text-purple-600" />
          <span className="text-base font-semibold">
            Vehicle Information
          </span>
        </div>
      }
      className="h-full rounded-2xl border border-gray-100 shadow-sm"
    >
      <div className="flex flex-col gap-6">
        {details.map((item) => (
          <Row key={item.label} align="middle" gutter={[16, 8]}>
            <Col xs={24} sm={9}>
              <Text type="secondary" className="text-sm">
                {item.label}
              </Text>
            </Col>

            <Col xs={24} sm={15}>
              <Text strong className="break-words text-sm">
                {item.value ?? "-"}
              </Text>
            </Col>
          </Row>
        ))}
      </div>
    </Card>
  );
}

export default VehicleInformation;
