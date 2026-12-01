import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    Card,
    Row,
    Col,
    Typography,
    Button,
    Spin,
    Empty,
    message,
    Tag,
} from 'antd';

import {
    ToolOutlined,
    ClockCircleOutlined,
    DollarOutlined,
} from '@ant-design/icons';

import { getActiveServices } from '../../services/serviceService';
import type { GarageService } from '../../types/service.types';

const { Title, Text, Paragraph } = Typography;

const Services = () => {

    const navigate = useNavigate();

    const [services, setServices] = useState<GarageService[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchServices = async () => {
        try {
            setLoading(true);

            const response = await getActiveServices();

            if (response.success) {
                setServices(response.data || []);
            } else {
                message.error(response.message || 'Failed to retrieve services');
            }

        } catch (error) {
            console.error('Error fetching services:', error);
            message.error('Unable to load garage services');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    // Navigate to booking page with selected service
    const handleBookService = (serviceId: string) => {
        navigate(`/bookings?serviceId=${serviceId}`);
    };

    return (
        <div style={{ padding: '24px' }}>

            <div style={{ marginBottom: '24px' }}>
                <Title level={2}>Garage Services</Title>

                <Text type="secondary">
                    Explore the services available at our garage.
                </Text>
            </div>

            {loading ? (

                <div style={{ textAlign: 'center', padding: '60px' }}>
                    <Spin size="large" />
                </div>

            ) : services.length === 0 ? (

                <Empty description="No services available" />

            ) : (

                <Row gutter={[20, 20]}>

                    {services.map((service) => (

                        <Col
                            xs={24}
                            sm={12}
                            lg={8}
                            key={service.serviceId}
                        >

                            <Card
                                hoverable
                                style={{
                                    height: '100%',
                                    borderRadius: '12px',
                                }}
                            >

                                <div style={{ marginBottom: '16px' }}>
                                    <ToolOutlined
                                        style={{
                                            fontSize: '32px',
                                            color: '#1677ff',
                                        }}
                                    />
                                </div>

                                <Title level={4}>
                                    {service.serviceName}
                                </Title>

                                <Paragraph type="secondary">
                                    {service.description || 'No description available'}
                                </Paragraph>

                                <div style={{ marginBottom: '12px' }}>

                                    <Tag icon={<ClockCircleOutlined />}>
                                        {service.estimatedDurationMinutes} minutes
                                    </Tag>

                                </div>

                                <div style={{ marginBottom: '20px' }}>

                                    <Text strong>
                                        <DollarOutlined /> Rs.{' '}
                                        {Number(service.price).toLocaleString('en-LK')}
                                    </Text>

                                </div>

                                <Button
                                    type="primary"
                                    block
                                    onClick={() => handleBookService(service.serviceId)}
                                >
                                    Book Service
                                </Button>

                            </Card>

                        </Col>

                    ))}

                </Row>

            )}

        </div>
    );
};

export default Services;