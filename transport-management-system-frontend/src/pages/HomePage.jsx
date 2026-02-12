import React from "react";
import { Link } from "react-router-dom";
import { Typography, Button, Row, Col, Card, Space, Divider } from "antd";
import Carousel from "./Carousel";
import vehicle_mng from "./../images/vehicle_mng.png";
import client_branch from "./../images/client_branch.png";
import trip_mngt from "./../images/trip_mngt.png";
import expense_mngt from "./../images/expense_mngt.png";
import salary_mng from "./../images/salary_mng.png";
import trip_payments from "./../images/trip_payments.png";

const { Title, Paragraph } = Typography;

const FeatureCard = ({ image, title, description }) => (
  <Col xs={24} md={8}>
    <Card bordered={false} style={{ textAlign: 'center', height: '100%' }}>
      <img
        src={image}
        alt={title}
        style={{ maxHeight: "150px", marginBottom: "16px" }}
      />
      <Title level={4}>{title}</Title>
      <Paragraph>{description}</Paragraph>
    </Card>
  </Col>
);

const HomePage = () => {
  return (
    <div>
      {/* Hero Section */}
      <Carousel />

      <div style={{ textAlign: 'center', padding: '48px 24px' }}>
        <Title>Manage Your Transport Business with Ease</Title>
        <Paragraph style={{ fontSize: '16px', color: 'rgba(0, 0, 0, 0.45)', maxWidth: '800px', margin: '24px auto' }}>
          A comprehensive platform for admins and transporters to efficiently
          manage vehicles, clients, bookings, employees, and more. Track trip
          expenses, monitor payments, and ensure seamless coordination of
          day-to-day operations. Simplify every aspect of transport management
          with real-time updates and detailed reports.
        </Paragraph>

        <Button type="primary" size="large" style={{ marginTop: '24px' }}>
          <Link to="/admin/dashboard">Get Started</Link>
        </Button>
      </div>

      {/* Features Section */}
      <div style={{ padding: '48px 24px' }}>
        <Row gutter={[32, 32]} justify="center">
          <FeatureCard
            image={vehicle_mng}
            title="Vehicle Management"
            description="Easily manage your fleet, from adding new vehicles to tracking their maintenance and availability."
          />
          <FeatureCard
            image={client_branch}
            title="Client & Branch Management"
            description="Add new clients, manage their details, and keep track of client branches for smooth operations."
          />
          <FeatureCard
            image={trip_mngt}
            title="Client Trip Management"
            description="Efficiently manage client trips by adding trips, tracking trip expenses, calculating prices, charges, and handling payments."
          />
        </Row>
      </div>

      {/* Additional Features Section */}
      <div style={{ padding: '48px 24px', backgroundColor: '#f5f5f5' }}>
        <Row gutter={[32, 32]} justify="center">
          <FeatureCard
            image={expense_mngt}
            title="Expense Management"
            description="Manage all types of expenses, from trip fuel costs to miscellaneous charges, and keep track of overall costs."
          />
          <FeatureCard
            image={salary_mng}
            title="Employee Salary Management"
            description="Manage employees such as drivers and helpers, track their salaries, assign them to trips, and monitor their performance."
          />
          <FeatureCard
            image={trip_payments}
            title="Trip Payment Records"
            description="Keep track of all trip payments, including whether payments have been fully made by the client or are still pending. Easily manage payment statuses for seamless financial operations."
          />
        </Row>
      </div>
    </div>
  );
};

export default HomePage;
