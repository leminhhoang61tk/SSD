import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { 
  Form, Input, Select, DatePicker, Button, Card, Typography, 
  Row, Col, message, Divider, InputNumber 
} from "antd";
import moment from "moment";

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const UpdateClientBooking = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [booking, setBooking] = useState({
    id: "",
    name: "",
    startDateTime: "",
    paymentDueDate: "",
    deliveredDateTime: "",
    startKm: "",
    vendorName: "",
    closeKm: "",
    totalKm: "",
    transportationMode: "Road",
    paidBy: "",
    paymentPaidBy: "",
    taxPaidBy: "",
    invoiceName: "",
    invoiceNumber: "",
    paymentStatus: "",
    comment: "",
    deliveryStatus: "",
    status: "",
  });

  const [existingStartDateTime, setExistingStartDateTime] = useState("");
  const [existingDeliveredDateTime, setExistingDeliveredDateTime] = useState("");
  const [selectedStartDateTime, setSelectedStartDateTime] = useState("");
  const [selectedDeliveredDateTime, setSelectedDeliveredDateTime] = useState("");

  useEffect(() => {
    const getBooking = async () => {
      const fetchBooking = await retrieveBooking();
      if (fetchBooking) {
        const bookingData = fetchBooking.booking;
        setBooking(bookingData);
        setExistingDeliveredDateTime(bookingData.deliveredDateTime);
        setExistingStartDateTime(bookingData.startDateTime);
        
        // Set form values
        form.setFieldsValue({
          ...bookingData,
          paymentDueDate: bookingData.paymentDueDate ? moment(bookingData.paymentDueDate) : null
        });
      }
    };
    getBooking();
  }, [bookingId, form]);

  const retrieveBooking = async () => {
    const response = await axios.get(
      `http://localhost:8080/api/transport/client/booking/fetch?bookingId=${bookingId}`
    );
    return response.data;
  };

  const handleInputChange = (name, value) => {
    setBooking((prevBooking) => ({
      ...prevBooking,
      [name]: value,
    }));
  };

  const convertToEpochTime = (dateString) => {
    const selectedDate = new Date(dateString);
    return selectedDate.getTime();
  };

  const onFinish = (values) => {
    if (!booking.id) {
      message.error("Booking Id is missing!");
      return;
    }

    // Prepare updated booking data
    const updatedBooking = {
      ...booking,
      ...values,
      startDateTime: selectedStartDateTime !== "" 
        ? convertToEpochTime(selectedStartDateTime) 
        : existingStartDateTime,
      deliveredDateTime: selectedDeliveredDateTime !== "" 
        ? convertToEpochTime(selectedDeliveredDateTime) 
        : existingDeliveredDateTime,
      paymentDueDate: values.paymentDueDate ? values.paymentDueDate.format('YYYY-MM-DD') : ""
    };

    fetch("http://localhost:8080/api/transport/client/booking/details/udpate", {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedBooking),
    })
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            message.success(res.responseMessage);
            setTimeout(() => {
              navigate(`/admin/client/booking/${booking.id}/detail`);
            }, 2000);
          } else if (!res.success) {
            message.error(res.responseMessage);
          } else {
            message.error("It seems server is down");
          }
        });
      })
      .catch((error) => {
        console.error(error);
        message.error("It seems server is down");
      });
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={<Title level={4} style={{ margin: 0, textAlign: 'center' }}>Update Order Booking</Title>}
        bordered={true}
        style={{ maxWidth: '1200px', margin: '0 auto' }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={booking}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="name"
                label="Name"
                rules={[{ required: true, message: 'Please enter name' }]}
              >
                <Input onChange={(e) => handleInputChange('name', e.target.value)} />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                label="Start Time"
              >
                <Input 
                  type="datetime-local" 
                  value={selectedStartDateTime}
                  onChange={(e) => setSelectedStartDateTime(e.target.value)}
                />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="startKm"
                label="Starting Odometer"
                rules={[{ required: true, message: 'Please enter starting odometer' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  onChange={(value) => handleInputChange('startKm', value)}
                />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="closeKm"
                label="Ending Odometer"
                rules={[{ required: true, message: 'Please enter ending odometer' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  onChange={(value) => handleInputChange('closeKm', value)}
                />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="totalKm"
                label="Distance Traveled"
                rules={[{ required: true, message: 'Please enter distance traveled' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  onChange={(value) => handleInputChange('totalKm', value)}
                />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="invoiceName"
                label="Invoice Name"
                rules={[{ required: true, message: 'Please enter invoice name' }]}
              >
                <Input onChange={(e) => handleInputChange('invoiceName', e.target.value)} />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="invoiceNumber"
                label="Invoice Number"
                rules={[{ required: true, message: 'Please enter invoice number' }]}
              >
                <Input onChange={(e) => handleInputChange('invoiceNumber', e.target.value)} />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="paymentDueDate"
                label="Payment Due Date"
                rules={[{ required: true, message: 'Please select payment due date' }]}
              >
                <DatePicker 
                  style={{ width: '100%' }} 
                  onChange={(date) => handleInputChange('paymentDueDate', date)}
                />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="vendorName"
                label="Vendor Type"
                rules={[{ required: true, message: 'Please select vendor type' }]}
              >
                <Select onChange={(value) => handleInputChange('vendorName', value)}>
                  <Option value="">Select Vendor Type</Option>
                  <Option value="Self">Self</Option>
                  <Option value="Third Party">Third Party</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="transportationMode"
                label="Transportation Mode"
              >
                <Select onChange={(value) => handleInputChange('transportationMode', value)}>
                  <Option value="Road">Road</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="paidBy"
                label="Paid By"
                rules={[{ required: true, message: 'Please select paid by' }]}
              >
                <Select onChange={(value) => handleInputChange('paidBy', value)}>
                  <Option value="">Select Paid By</Option>
                  <Option value="Consignore">Consignore</Option>
                  <Option value="Consignee">Consignee</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="taxPaidBy"
                label="Tax Paid By"
                rules={[{ required: true, message: 'Please select tax paid by' }]}
              >
                <Select onChange={(value) => handleInputChange('taxPaidBy', value)}>
                  <Option value="">Select Tax Paid By</Option>
                  <Option value="Consignore">Consignore</Option>
                  <Option value="Consignee">Consignee</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="paymentPaidBy"
                label="Payment Paid By"
                rules={[{ required: true, message: 'Please select payment paid by' }]}
              >
                <Select onChange={(value) => handleInputChange('paymentPaidBy', value)}>
                  <Option value="">Select Payment Paid By</Option>
                  <Option value="Consignore">Consignore</Option>
                  <Option value="Consignee">Consignee</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="paymentStatus"
                label="Payment Status"
                rules={[{ required: true, message: 'Please select payment status' }]}
              >
                <Select onChange={(value) => handleInputChange('paymentStatus', value)}>
                  <Option value="">Select Payment Status</Option>
                  <Option value="Pending">Pending</Option>
                  <Option value="Not Paid">Not Paid</Option>
                  <Option value="Paid">Paid</Option>
                  <Option value="Partial Paid">Partial Paid</Option>
                  <Option value="Done">Done</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                label="Delivery Date Time"
              >
                <Input 
                  type="datetime-local" 
                  value={selectedDeliveredDateTime}
                  onChange={(e) => setSelectedDeliveredDateTime(e.target.value)}
                />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="deliveryStatus"
                label="Delivery Status"
                rules={[{ required: true, message: 'Please select delivery status' }]}
              >
                <Select onChange={(value) => handleInputChange('deliveryStatus', value)}>
                  <Option value="">Select Delivery Status</Option>
                  <Option value="Pending">Pending</Option>
                  <Option value="In Transit">In Transit</Option>
                  <Option value="Delivered">Delivered</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="status"
                label="Order Status"
                rules={[{ required: true, message: 'Please select order status' }]}
              >
                <Select onChange={(value) => handleInputChange('status', value)}>
                  <Option value="">Select Status</Option>
                  <Option value="Open">Open</Option>
                  <Option value="Closed">Closed</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={24}>
              <Form.Item
                name="comment"
                label="Comment"
                rules={[{ required: true, message: 'Please enter comment' }]}
              >
                <TextArea 
                  rows={4} 
                  onChange={(e) => handleInputChange('comment', e.target.value)}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item style={{ textAlign: 'center', marginTop: '24px' }}>
            <Button type="primary" htmlType="submit" size="large">
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default UpdateClientBooking;
