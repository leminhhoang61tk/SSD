import { Form, Input, Button, Typography, Row, Col } from 'antd';

const { Title, Paragraph } = Typography;
const { TextArea } = Input;

const ContactUsPage = () => {
  const [form] = Form.useForm();

  const onFinish = (values) => {
    console.log('Received values:', values);
    // Handle form submission here
  };

  return (
    <div className="container my-5">
      <Row justify="center">
        <Col span={24} className="text-center">
          <Title level={2} style={{ marginBottom: 24 }}>Contact Us</Title>
        </Col>
        <Col xs={24} md={20} lg={16}>
          <Paragraph style={{ textAlign: 'center', marginBottom: 32 }}>
            Have questions or need assistance? We're here to help. Whether
            you're an admin needing support with managing operations or a
            transporter with queries about vehicle management, client bookings,
            or expenses, feel free to reach out. Our dedicated support team is
            always ready to assist you.
          </Paragraph>

          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
          >
            <Form.Item
              name="name"
              label="Full Name"
              rules={[{ required: true, message: 'Please input your name' }]}
            >
              <Input placeholder="Enter your full name" />
            </Form.Item>

            <Form.Item
              name="email"
              label="Email Address"
              rules={[
                { 
                  required: true, 
                  message: 'Please input your email' 
                },
                { 
                  type: 'email', 
                  message: 'Please enter a valid email' 
                }
              ]}
            >
              <Input placeholder="Enter your email address" />
            </Form.Item>

            <Form.Item
              name="message"
              label="Message"
              rules={[{ required: true, message: 'Please input your message' }]}
            >
              <TextArea rows={4} placeholder="Enter your message here" />
            </Form.Item>

            <Form.Item>
              <Button 
                type="primary" 
                htmlType="submit"
                style={{ width: '100%', maxWidth: '200px', margin: '0 auto' }}
                block
              >
                Submit
              </Button>
            </Form.Item>
          </Form>
        </Col>
      </Row>
    </div>
  );
};

export default ContactUsPage;