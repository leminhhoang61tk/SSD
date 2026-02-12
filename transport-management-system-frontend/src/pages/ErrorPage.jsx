import React from "react";
import { Typography, Button, Row, Col, Result } from "antd";
import { HomeOutlined } from "@ant-design/icons";

const { Title, Paragraph } = Typography;

const ErrorPage = () => {
  return (
    <Row justify="center" align="middle" style={{ minHeight: "80vh" }}>
      <Col xs={24} md={16}>
        <Result
          status="404"
          title={<Title level={1} type="danger">404</Title>}
          subTitle={<Title level={2}>Oops! Page Not Found</Title>}
          extra={
            <>
              <Paragraph style={{ fontSize: 18 }}>
                The page you are looking for might have been removed or is
                temporarily unavailable.
              </Paragraph>
              <Button 
                type="primary" 
                size="large" 
                icon={<HomeOutlined />} 
                href="/"
              >
                Go Back to Home
              </Button>
            </>
          }
        />
      </Col>
    </Row>
  );
};

export default ErrorPage;
