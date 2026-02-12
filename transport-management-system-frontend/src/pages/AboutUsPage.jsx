import React from 'react';
import { Row, Col, Typography, Card } from 'antd';

const { Title, Paragraph } = Typography;

const AboutUsPage = () => {
  return (
    <div style={{ padding: '24px 0' }}>
      <Row justify="center">
        <Col span={24} style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2}>About Us</Title>
        </Col>
        <Col xs={24} md={20} lg={16}>
          <Card>
            <Paragraph style={{ fontSize: 16, textAlign: 'center', marginBottom: 24 }}>
              Welcome to <strong>Transport Management System</strong>, your all-in-one
              solution for efficiently managing transport operations. Whether you're
              an admin or a transporter, we streamline the entire process, from vehicle
              management to client bookings and employee oversight.
            </Paragraph>
            <Paragraph style={{ fontSize: 16, textAlign: 'center', marginBottom: 24 }}>
              At <strong>Transport Management System</strong>, we aim to bridge the gap
              between transport companies and clients by offering a secure and
              user-friendly platform. Our advanced system ensures seamless management
              of vehicles, client trips, employee details, and expenses, making
              day-to-day operations hassle-free.
            </Paragraph>
            <Paragraph style={{ fontSize: 16, textAlign: 'center' }}>
              Join us today to take control of your transport business, streamline
              operations, track payments, and manage all aspects of your logistics in
              one place. We are committed to helping you grow and operate with
              efficiency and ease.
            </Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AboutUsPage;