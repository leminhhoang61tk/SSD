import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  Card, Typography, Descriptions, Button, Modal, Form, Input, 
  Select, DatePicker, Upload, Table, Tabs, Row, Col, message, Divider 
} from "antd";
import { 
  UploadOutlined, FileOutlined, EditOutlined, 
  PlusCircleOutlined, DollarOutlined 
} from "@ant-design/icons";
import moment from "moment";

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;
const { Option } = Select;

const VehicleDetail = () => {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [otherExpenseForm] = Form.useForm();
  
  const [vehicle, setVehicle] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState("");
  const [selectedImage1, setSelectImage1] = useState(null);
  const [selectedImage, setSelectImage] = useState(null);
  
  // Modal states
  const [showDocModal, setShowDocModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showFuelExpenseModal, setShowFuelExpenseModal] = useState(false);
  const [showOtherExpenseModal, setShowOtherExpenseModal] = useState(false);

  // Form states
  const [fuelExpense, setFuelExpense] = useState({
    expenseTime: "",
    fuelType: "",
    vendorName: "",
    startingKm: "",
    currentKm: "",
    amount: "",
    fullOrPartial: "",
    fuelRatePerLitre: "",
    filledLitre: "",
    paymentMode: "",
    paymentDetails: "",
    remark: "",
    clientTripId: "",
    vehicleId: vehicleId,
  });

  const [otherExpense, setOtherExpense] = useState({
    expenseTime: "",
    expenseType: "",
    vendorName: "",
    locationDetails: "",
    city: "",
    pinCode: "",
    state: "",
    amount: 0,
    paymentMode: "",
    paymentDetails: "",
    remark: "",
    clientTripId: 0,
    vehicleId: vehicleId,
  });

  useEffect(() => {
    const getVehicle = async () => {
      const fetchVehicle = await retrieveVehicle();
      if (fetchVehicle) {
        setVehicle(fetchVehicle.vehicles[0]);
      }
    };

    const getAllBookings = async () => {
      const bookings = await retrieveAllBookings();
      if (bookings) {
        setBookings(bookings.bookings);
      }
    };

    getAllBookings();
    getVehicle();
  }, [vehicleId]);

  const retrieveAllBookings = async () => {
    const response = await axios.get(
      "http://localhost:8080/api/transport/client/booking/fetch/all",
      {
        headers: {
          // Authorization: "Bearer " + admin_jwtToken,
        },
      }
    );
    return response.data;
  };

  const retrieveVehicle = async () => {
    const response = await axios.get(
      `http://localhost:8080/api/transport/vehicle/fetch?vehicleId=${vehicleId}`
    );
    return response.data;
  };

  const showReceiptDocModal = (docFileName) => {
    setSelectedDoc(docFileName);
    setShowDocModal(true);
  };

  const updateVehicleDocument = () => {
    navigate("/admin/vehicle/document/update", { state: vehicle });
  };

  const updateVehicleDetails = () => {
    navigate(`/admin/vehicle/${vehicleId}/update/detail`, { state: vehicle });
  };

  const handleFuelExpenseInput = (e) => {
    setFuelExpense({ ...fuelExpense, [e.target.name]: e.target.value });
  };

  const handleOtherExpenseInput = (e) => {
    setOtherExpense({ ...otherExpense, [e.target.name]: e.target.value });
  };

  const handleFuelExpenseFormSubmit = (values) => {
    if (!values) {
      message.error("Invalid input!");
      return;
    }

    const formData = new FormData();
    Object.keys(values).forEach(key => {
      formData.append(key, values[key]);
    });
    
    if (selectedImage1) {
      formData.append("receiptUpload", selectedImage1);
    }

    axios
      .put(
        "http://localhost:8080/api/transport/client/booking/fuel/expense/add",
        formData
      )
      .then((resp) => {
        const response = resp.data;

        if (response.success) {
          message.success(response.responseMessage);
        } else if (!response.success) {
          message.error(response.responseMessage);
        } else {
          message.error("It seems server is down!");
        }
      })
      .catch((error) => {
        console.error(error);
        message.error(
          error.response?.data?.responseMessage || "It seems server is down"
        );
      });
  };

  const handleOtherExpenseFormSubmit = (values) => {
    if (!values) {
      message.error("Invalid input!");
      return;
    }

    const formData = new FormData();
    Object.keys(values).forEach(key => {
      formData.append(key, values[key]);
    });
    
    if (selectedImage) {
      formData.append("receiptUpload", selectedImage);
    }

    axios
      .put(
        "http://localhost:8080/api/transport/client/booking/other/expense/add",
        formData
      )
      .then((resp) => {
        const response = resp.data;

        if (response.success) {
          message.success(response.responseMessage);
          setTimeout(() => {
            window.location.reload(true);
          }, 2000);
        } else if (!response.success) {
          message.error(response.responseMessage);
        } else {
          message.error("It seems server is down!");
        }
      })
      .catch((error) => {
        console.error(error);
        message.error(
          error.response?.data?.responseMessage || "It seems server is down"
        );
      });
  };

  const fuelExpenseColumns = [
    {
      title: 'Expense Date',
      dataIndex: 'expenseTime',
      key: 'expenseTime',
    },
    {
      title: 'Client Trip',
      dataIndex: 'clientTripName',
      key: 'clientTripName',
    },
    {
      title: 'Vendor Name',
      dataIndex: 'vendorName',
      key: 'vendorName',
    },
    {
      title: 'Fuel Type',
      dataIndex: 'fuelType',
      key: 'fuelType',
    },
    {
      title: 'Starting Km',
      dataIndex: 'startingKm',
      key: 'startingKm',
    },
    {
      title: 'Current Km',
      dataIndex: 'currentKm',
      key: 'currentKm',
    },
    {
      title: 'Filled Litres',
      dataIndex: 'filledLitre',
      key: 'filledLitre',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
    },
    {
      title: 'Payment Mode',
      dataIndex: 'paymentMode',
      key: 'paymentMode',
    },
    {
      title: 'Receipt',
      key: 'receipt',
      render: (_, record) => (
        <Button 
          type="primary" 
          size="small" 
          icon={<FileOutlined />}
          onClick={() => showReceiptDocModal(record.receiptUpload)}
        >
          View Receipt
        </Button>
      ),
    },
  ];

  const otherExpenseColumns = [
    {
      title: 'Expense Date',
      dataIndex: 'expenseTime',
      key: 'expenseTime',
    },
    {
      title: 'Client Trip',
      dataIndex: 'clientTripName',
      key: 'clientTripName',
    },
    {
      title: 'Vendor Name',
      dataIndex: 'vendorName',
      key: 'vendorName',
    },
    {
      title: 'Expense Type',
      dataIndex: 'expenseType',
      key: 'expenseType',
    },
    {
      title: 'Location',
      dataIndex: 'locationDetails',
      key: 'locationDetails',
    },
    {
      title: 'City',
      dataIndex: 'city',
      key: 'city',
    },
    {
      title: 'Pin Code',
      dataIndex: 'pinCode',
      key: 'pinCode',
    },
    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
    },
    {
      title: 'Payment Mode',
      dataIndex: 'paymentMode',
      key: 'paymentMode',
    },
    {
      title: 'Receipt',
      key: 'receipt',
      render: (_, record) => (
        <Button 
          type="primary" 
          size="small" 
          icon={<FileOutlined />}
          onClick={() => showReceiptDocModal(record.receiptUpload)}
        >
          View Receipt
        </Button>
      ),
    },
  ];

  if (!vehicle) return <div style={{ textAlign: 'center', padding: '50px' }}><Typography.Title level={4}>Loading...</Typography.Title></div>;

  return (
    <div style={{ padding: '16px' }}>
      <Card
        title={<Title level={3} style={{ margin: 0 }}>Vehicle Details</Title>}
        style={{ marginBottom: '24px' }}
        extra={
          <Button type="primary" icon={<FileOutlined />} onClick={() => setShowModal(true)}>
            View Document
          </Button>
        }
      >
        <Tabs defaultActiveKey="1">
          <TabPane tab="Basic Information" key="1">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Descriptions title="Basic Information" bordered column={1}>
                  <Descriptions.Item label="Name">{vehicle.name}</Descriptions.Item>
                  <Descriptions.Item label="Vehicle No.">{vehicle.vehicleNumber}</Descriptions.Item>
                  <Descriptions.Item label="Company Name">{vehicle.companyName}</Descriptions.Item>
                  <Descriptions.Item label="Registration No.">{vehicle.registrationNumber}</Descriptions.Item>
                  <Descriptions.Item label="Driver's License">{vehicle.passingType}</Descriptions.Item>
                </Descriptions>
              </Col>
              <Col span={12}>
                <Descriptions title="Insurance and Permit" bordered column={1}>
                  <Descriptions.Item label="Insurance Start Date">{vehicle.insuranceStartDate}</Descriptions.Item>
                  <Descriptions.Item label="Insurance Expiry Date">{vehicle.expireInsuranceDate}</Descriptions.Item>
                  <Descriptions.Item label="Permit No.">{vehicle.permitNumber}</Descriptions.Item>
                  <Descriptions.Item label="Permit Expiry Date">{vehicle.permitExpireDate}</Descriptions.Item>
                </Descriptions>
              </Col>
            </Row>
            <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
              <Col span={12}>
                <Descriptions title="Vehicle Maintenance" bordered column={1}>
                  <Descriptions.Item label="Vehicle Inspection Expiry Date">{vehicle.smokeTestExpireDate}</Descriptions.Item>
                  <Descriptions.Item label="Gare Box Expiry Date">{vehicle.gareBoxExpireDate}</Descriptions.Item>
                  <Descriptions.Item label="Oil Change Date">{vehicle.oilChangeDate}</Descriptions.Item>
                  <Descriptions.Item label="Vehicle Purchase Date">{vehicle.vehiclePurchaseDate}</Descriptions.Item>
                </Descriptions>
              </Col>
              <Col span={12}>
                <Descriptions title="Other Details" bordered column={1}>
                  <Descriptions.Item label="Remark">{vehicle.remark || 'N/A'}</Descriptions.Item>
                </Descriptions>
              </Col>
            </Row>
          </TabPane>
          
          <TabPane tab="Fuel Expenses" key="2">
            {vehicle.fuelExpenses && vehicle.fuelExpenses.length > 0 ? (
              <Table 
                dataSource={vehicle.fuelExpenses} 
                columns={fuelExpenseColumns} 
                rowKey="id"
                scroll={{ x: 'max-content' }}
                pagination={{ pageSize: 5 }}
              />
            ) : (
              <Text type="secondary">Fuel expense not present for this vehicle.</Text>
            )}
          </TabPane>
          
          <TabPane tab="Other Expenses" key="3">
            {vehicle.otherExpenses && vehicle.otherExpenses.length > 0 ? (
              <Table 
                dataSource={vehicle.otherExpenses} 
                columns={otherExpenseColumns} 
                rowKey="id"
                scroll={{ x: 'max-content' }}
                pagination={{ pageSize: 5 }}
              />
            ) : (
              <Text type="secondary">Other expenses not present for this booking.</Text>
            )}
          </TabPane>
        </Tabs>

        <Divider />
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
          <Button 
            type="primary" 
            icon={<PlusCircleOutlined />}
            onClick={() => setShowFuelExpenseModal(true)}
          >
            Add Fuel Expense
          </Button>
          
          <Button 
            type="primary" 
            icon={<DollarOutlined />}
            onClick={() => setShowOtherExpenseModal(true)}
          >
            Add Other Expense
          </Button>
          
          <Button 
            type="primary" 
            icon={<EditOutlined />}
            onClick={updateVehicleDetails}
          >
            Update Vehicle Detail
          </Button>
          
          <Button 
            type="primary" 
            icon={<FileOutlined />}
            onClick={updateVehicleDocument}
          >
            Update Vehicle Document
          </Button>
        </div>
      </Card>

      {/* Document Modal */}
      <Modal
        title="Document"
        open={showModal}
        onCancel={() => setShowModal(false)}
        width="80%"
        style={{ top: 20 }}
        footer={[
          <Button key="close" onClick={() => setShowModal(false)}>
            Close
          </Button>
        ]}
      >
        <iframe
          src={`http://localhost:8080/api/user/document/${vehicle.uploadDocuments}/view`}
          width="100%"
          height="600px"
          style={{ border: 'none' }}
          title="Document Preview"
        />
      </Modal>

      {/* Receipt Document Modal */}
      <Modal
        title="Receipt Document"
        open={showDocModal}
        onCancel={() => setShowDocModal(false)}
        width="80%"
        style={{ top: 20 }}
        footer={[
          <Button key="close" onClick={() => setShowDocModal(false)}>
            Close
          </Button>
        ]}
      >
        <iframe
          src={`http://localhost:8080/api/user/document/${selectedDoc}/view`}
          width="100%"
          height="600px"
          style={{ border: 'none' }}
          title="Receipt Preview"
        />
      </Modal>

      {/* Fuel Expense Modal */}
      <Modal
        title="Add Fuel Expense"
        open={showFuelExpenseModal}
        onCancel={() => setShowFuelExpenseModal(false)}
        width="80%"
        footer={null}
      >
        <Form
          layout="vertical"
          onFinish={handleFuelExpenseFormSubmit}
          initialValues={{
            vehicleId: vehicleId
          }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="fuelType"
                label="Fuel Type"
                rules={[{ required: true, message: 'Please select fuel type' }]}
              >
                <Select placeholder="Select Type">
                  <Option value="Diesel">Diesel</Option>
                  <Option value="Petrol">Petrol</Option>
                  <Option value="Gas">Gas</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="expenseTime"
                label="Expense Time"
                rules={[{ required: true, message: 'Please select expense time' }]}
              >
                <DatePicker showTime format="YYYY-MM-DD HH:mm:ss" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="vendorName"
                label="Vendor Name"
                rules={[{ required: true, message: 'Please select vendor' }]}
              >
                <Select placeholder="Select Vendor">
                  <Option value="IOCL">IOCL</Option>
                  <Option value="BPL">BPL</Option>
                  <Option value="Reliance">Reliance</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="startingKm"
                label="Starting Kilometer"
                rules={[{ required: true, message: 'Please enter starting KM' }]}
              >
                <Input placeholder="Enter starting KM" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="currentKm"
                label="Current Kilometer"
                rules={[{ required: true, message: 'Please enter current KM' }]}
              >
                <Input placeholder="Enter current KM" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="amount"
                label="Amount"
                rules={[{ required: true, message: 'Please enter amount' }]}
              >
                <Input type="number" placeholder="Enter amount" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="fullOrPartial"
                label="Full or Partial"
                rules={[{ required: true, message: 'Please select option' }]}
              >
                <Select placeholder="Select Option">
                  <Option value="Full">Full</Option>
                  <Option value="Partial">Partial</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="fuelRatePerLitre"
                label="Fuel Rate Per Litre"
                rules={[{ required: true, message: 'Please enter fuel rate' }]}
              >
                <Input type="number" placeholder="Enter fuel rate per litre" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="filledLitre"
                label="Filled Litres"
                rules={[{ required: true, message: 'Please enter litres filled' }]}
              >
                <Input type="number" placeholder="Enter litres filled" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="paymentMode"
                label="Payment Mode"
                rules={[{ required: true, message: 'Please select payment mode' }]}
              >
                <Select placeholder="Select Payment Mode">
                  <Option value="Account">Account</Option>
                  <Option value="Cash">Cash</Option>
                  <Option value="UPI">UPI</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="paymentDetails"
                label="Payment Details"
              >
                <Input placeholder="Enter payment details" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="remark"
                label="Remark"
              >
                <Input placeholder="Enter any remarks" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="clientTripId"
                label="Client Trip"
                rules={[{ required: true, message: 'Please select trip' }]}
              >
                <Select placeholder="Select Trip">
                  {bookings.map((booking) => (
                    <Option key={booking.id} value={booking.id}>
                      {`${booking.name} [ ${booking.fromClient.name} (${booking.bookingPointStation.city}) - ${booking.toClient.name} (${booking.deliveryPointStation.city}) ]`}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="receiptUpload"
                label="Receipt"
                rules={[{ required: true, message: 'Please upload receipt' }]}
              >
                <Upload 
                  beforeUpload={() => false}
                  onChange={(info) => setSelectImage1(info.file)}
                  maxCount={1}
                >
                  <Button icon={<UploadOutlined />}>Select File</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              Add Fuel Expense
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Other Expense Modal */}
      <Modal
        title="Add Other Expense"
        open={showOtherExpenseModal}
        onCancel={() => setShowOtherExpenseModal(false)}
        width="80%"
        footer={null}
      >
        <Form
          layout="vertical"
          onFinish={handleOtherExpenseFormSubmit}
          initialValues={{
            vehicleId: vehicleId
          }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="expenseTime"
                label="Expense Time"
                rules={[{ required: true, message: 'Please select expense time' }]}
              >
                <DatePicker showTime format="YYYY-MM-DD HH:mm:ss" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="expenseType"
                label="Expense Type"
                rules={[{ required: true, message: 'Please enter expense type' }]}
              >
                <Input placeholder="Enter expense type" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="vendorName"
                label="Vendor Name"
                rules={[{ required: true, message: 'Please enter vendor name' }]}
              >
                <Input placeholder="Enter vendor name" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="locationDetails"
                label="Location Details"
                rules={[{ required: true, message: 'Please enter location details' }]}
              >
                <Input placeholder="Enter location details" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="city"
                label="City"
                rules={[{ required: true, message: 'Please enter city' }]}
              >
                <Input placeholder="Enter city" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="pinCode"
                label="Pin Code"
                rules={[{ required: true, message: 'Please enter pin code' }]}
              >
                <Input placeholder="Enter pin code" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="state"
                label="State"
                rules={[{ required: true, message: 'Please enter state' }]}
              >
                <Input placeholder="Enter state" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="amount"
                label="Amount"
                rules={[{ required: true, message: 'Please enter amount' }]}
              >
                <Input type="number" placeholder="Enter amount" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="paymentMode"
                label="Payment Mode"
                rules={[{ required: true, message: 'Please select payment mode' }]}
              >
                <Select placeholder="Select Payment Mode">
                  <Option value="Account">Account</Option>
                  <Option value="Cash">Cash</Option>
                  <Option value="UPI">UPI</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="paymentDetails"
                label="Payment Details"
              >
                <Input placeholder="Enter payment details" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="remark"
                label="Remark"
              >
                <Input placeholder="Enter any remarks" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="clientTripId"
                label="Client Trip"
                rules={[{ required: true, message: 'Please select trip' }]}
              >
                <Select placeholder="Select Trip">
                  {bookings.map((booking) => (
                    <Option key={booking.id} value={booking.id}>
                      {`${booking.name} [ ${booking.fromClient.name} (${booking.bookingPointStation.city}) - ${booking.toClient.name} (${booking.deliveryPointStation.city}) ]`}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="receiptUpload"
                label="Receipt"
                rules={[{ required: true, message: 'Please upload receipt' }]}
              >
                <Upload 
                  beforeUpload={() => false}
                  onChange={(info) => setSelectImage(info.file)}
                  maxCount={1}
                >
                  <Button icon={<UploadOutlined />}>Select File</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              Add Other Expense
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default VehicleDetail;
