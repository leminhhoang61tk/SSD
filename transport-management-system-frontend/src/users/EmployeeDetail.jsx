import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Card,
  Typography,
  Button,
  Row,
  Col,
  Divider,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Upload,
  Table,
  Space,
  Spin,
  message,
  Descriptions
} from "antd";
import {
  EditOutlined,
  FileOutlined,
  DollarOutlined,
  EyeOutlined,
  UploadOutlined
} from "@ant-design/icons";

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const EmployeeDetail = () => {
  const { employeeId } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  // State variables
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [selectedSalaryDoc, setSelectedSalaryDoc] = useState("");
  
  // Modal states
  const [documentModalVisible, setDocumentModalVisible] = useState(false);
  const [salaryModalVisible, setSalaryModalVisible] = useState(false);
  const [viewSalaryModalVisible, setViewSalaryModalVisible] = useState(false);
  const [salaryReceiptModalVisible, setSalaryReceiptModalVisible] = useState(false);

  // Initial salary state
  const [salary, setSalary] = useState({
    userId: employeeId,
    vehicleId: 0,
    salaryType: "",
    tripId: 0,
    amount: 0.0,
    paymentMode: "",
    paymentDetails: "",
    remark: "",
  });

  // Fetch data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchEmployee(),
          fetchVehicles(),
          fetchBookings()
        ]);
      } catch (error) {
        console.error("Error fetching data:", error);
        message.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [employeeId]);

  // Data fetching functions
  const fetchEmployee = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/user/fetch/user-id?userId=${employeeId}`
      );
      if (response.data && response.data.users && response.data.users.length > 0) {
        setUser(response.data.users[0]);
      }
    } catch (error) {
      console.error("Error fetching employee:", error);
      throw error;
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8080/api/transport/vehicle/fetch/all"
      );
      if (response.data && response.data.vehicles) {
        setVehicles(response.data.vehicles);
      }
    } catch (error) {
      console.error("Error fetching vehicles:", error);
      throw error;
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8080/api/transport/client/booking/fetch/all"
      );
      if (response.data && response.data.bookings) {
        setBookings(response.data.bookings);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      throw error;
    }
  };

  // Event handlers
  const handleInputChange = (e) => {
    setSalary({ ...salary, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name, value) => {
    setSalary({ ...salary, [name]: value });
  };

  const handleFileChange = (info) => {
    if (info.file.status !== 'uploading') {
      setSelectedDocument(info.file.originFileObj);
    }
  };

  const showSalaryReceiptModal = (receiptFileName) => {
    setSelectedSalaryDoc(receiptFileName);
    setSalaryReceiptModalVisible(true);
  };

  const updateEmployeeDocument = () => {
    navigate("/admin/employee/document/update", { state: user });
  };

  const updateEmployeeDetails = () => {
    navigate(`/admin/employee/${employeeId}/update/detail`, { state: user });
  };

  // Form submission
  const handleSalarySubmit = async (values) => {
    if (!selectedDocument) {
      message.error("Please upload a receipt document");
      return;
    }

    const formData = new FormData();
    formData.append("userId", employeeId);
    formData.append("vehicleId", values.vehicleId || 0);
    formData.append("salaryType", values.salaryType);
    formData.append("tripId", values.tripId || 0);
    formData.append("amount", values.amount);
    formData.append("paymentMode", values.paymentMode);
    formData.append("paymentDetails", values.paymentDetails);
    formData.append("remark", values.remark);
    formData.append("receiptUpload", selectedDocument);

    try {
      const response = await axios.post(
        "http://localhost:8080/api/user/employee/salary/add",
        formData
      );

      if (response.data.success) {
        message.success(response.data.responseMessage);
        setSalaryModalVisible(false);
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        message.error(response.data.responseMessage);
      }
    } catch (error) {
      console.error("Error adding salary:", error);
      message.error(
        error.response?.data?.responseMessage || "Failed to add salary"
      );
    }
  };

  // Table columns for salary data
  const salaryColumns = [
    { title: '#', dataIndex: 'index', key: 'index' },
    { title: 'Salary Type', dataIndex: 'salaryType', key: 'salaryType' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount' },
    { title: 'Payment Mode', dataIndex: 'paymentMode', key: 'paymentMode' },
    { title: 'Payment Details', dataIndex: 'paymentDetails', key: 'paymentDetails' },
    { 
      title: 'Client Trip Name', 
      dataIndex: 'clientTripName', 
      key: 'clientTripName',
      render: (text) => text || 'N/A'
    },
    { 
      title: 'Vehicle', 
      dataIndex: 'vehicle', 
      key: 'vehicle',
      render: (vehicle) => (vehicle ? vehicle.name : 'N/A')
    },
    { title: 'Remark', dataIndex: 'remark', key: 'remark' },
    {
      title: 'Receipt',
      key: 'receipt',
      render: (_, record) => (
        <Button 
          type="primary" 
          size="small" 
          icon={<EyeOutlined />}
          onClick={() => showSalaryReceiptModal(record.receiptUpload)}
        >
          View Receipt
        </Button>
      )
    }
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" tip="Loading employee details..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ textAlign: 'center', margin: '50px' }}>
        <Title level={3}>Employee not found</Title>
        <Button type="primary" onClick={() => navigate('/admin/employees')}>
          Back to Employees List
        </Button>
      </div>
    );
  }

  const { employee } = user;

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={<Title level={3}>Employee Details</Title>}
        bordered={false}
        className="shadow"
      >
        <Row gutter={[24, 24]}>
          <Col xs={24} md={12}>
            <Title level={5} type="primary">Basic Information</Title>
            <Descriptions column={1} bordered>
              <Descriptions.Item label="Full Name">{employee.fullName}</Descriptions.Item>
              <Descriptions.Item label="Tax Identification Number (TIN)">{employee.panNumber}</Descriptions.Item>
              <Descriptions.Item label="National ID Number">{employee.aadharNumber}</Descriptions.Item>
              {employee.role === "Driver" && (
                <>
                  <Descriptions.Item label="License Number">{employee.licenseNumber}</Descriptions.Item>
                  <Descriptions.Item label="License Expiry Date">{employee.licenseExpiryDate}</Descriptions.Item>
                </>
              )}
              <Descriptions.Item label="Role">{employee.role}</Descriptions.Item>
              <Descriptions.Item label="Full Address">{employee.fullAddress}</Descriptions.Item>
              <Descriptions.Item label="City">{employee.city}</Descriptions.Item>
              <Descriptions.Item label="Pin Code">{employee.pinCode}</Descriptions.Item>
              <Descriptions.Item label="State">{employee.state}</Descriptions.Item>
              <Descriptions.Item label="Country">{employee.country}</Descriptions.Item>
            </Descriptions>
          </Col>
          
          <Col xs={24} md={12}>
            <Title level={5} type="primary">Work and Account Information</Title>
            <Descriptions column={1} bordered>
              <Descriptions.Item label="Work Start Date">{employee.workStartDate}</Descriptions.Item>
              <Descriptions.Item label="Work End Date">{employee.workEndDate}</Descriptions.Item>
              <Descriptions.Item label="Account Number">{employee.accountNumber}</Descriptions.Item>
              <Descriptions.Item label="IFSC Code">{employee.ifscNumber}</Descriptions.Item>
              <Descriptions.Item label="Status">{employee.status}</Descriptions.Item>
              <Descriptions.Item label="Comments">{employee.comments}</Descriptions.Item>
              <Descriptions.Item label="Documents">
                <Button 
                  type="primary" 
                  icon={<FileOutlined />} 
                  onClick={() => setDocumentModalVisible(true)}
                >
                  View Document
                </Button>
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>
        
        <Divider />
        
        <div style={{ textAlign: 'center' }}>
          <Space size="large">
            <Button 
              type="primary" 
              icon={<DollarOutlined />} 
              onClick={() => setSalaryModalVisible(true)}
            >
              Add Salary
            </Button>
            
            <Button 
              icon={<EyeOutlined />} 
              onClick={() => setViewSalaryModalVisible(true)}
            >
              View Salary
            </Button>
            
            <Button 
              icon={<EditOutlined />} 
              onClick={updateEmployeeDetails}
            >
              Update Employee Detail
            </Button>
            
            <Button 
              icon={<UploadOutlined />} 
              onClick={updateEmployeeDocument}
            >
              Update Employee Document
            </Button>
          </Space>
        </div>
      </Card>

      {/* Document Modal */}
      <Modal
        title="Employee Document"
        open={documentModalVisible}
        onCancel={() => setDocumentModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDocumentModalVisible(false)}>
            Close
          </Button>
        ]}
        width="80%"
        style={{ top: 20 }}
        bodyStyle={{ height: 'calc(90vh - 108px)' }}
      >
        <iframe
          src={`http://localhost:8080/api/user/document/${employee.uploadDocuments}/view`}
          width="100%"
          height="100%"
          style={{ border: 'none' }}
          title="Document Preview"
        />
      </Modal>

      {/* Add Salary Modal */}
      <Modal
        title="Add Salary"
        open={salaryModalVisible}
        onCancel={() => setSalaryModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSalarySubmit}
          initialValues={{ userId: employeeId }}
        >
          <Form.Item
            name="tripId"
            label="Client Trip"
            rules={[{ required: true, message: 'Please select a client trip' }]}
          >
            <Select placeholder="Select Client Trip">
              {bookings.map((booking) => (
                <Option key={booking.id} value={booking.id}>
                  {booking.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            name="amount"
            label="Amount"
            rules={[{ required: true, message: 'Please enter amount' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter Amount"
              min={0}
              precision={2}
            />
          </Form.Item>
          
          {employee.role === "Driver" && (
            <Form.Item
              name="vehicleId"
              label="Vehicle"
              rules={[{ required: true, message: 'Please select a vehicle' }]}
            >
              <Select placeholder="Select Vehicle">
                {vehicles.map((vehicle) => (
                  <Option key={vehicle.id} value={vehicle.id}>
                    {vehicle.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          )}
          
          <Form.Item
            name="salaryType"
            label="Salary Type"
            rules={[{ required: true, message: 'Please select salary type' }]}
          >
            <Select placeholder="Select Salary Type">
              <Option value="Advance">Advance</Option>
              <Option value="Monthly">Monthly</Option>
              <Option value="Trip">Trip</Option>
              <Option value="Part Payment">Part Payment</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="paymentMode"
            label="Payment Mode"
            rules={[{ required: true, message: 'Please select payment mode' }]}
          >
            <Select placeholder="Select Payment Mode">
              <Option value="Account">Account</Option>
              <Option value="Cash">Cash</Option>
              <Option value="UPI">UPI</Option>
              <Option value="Other">Other</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="paymentDetails"
            label="Payment Detail"
            rules={[{ required: true, message: 'Please enter payment details' }]}
          >
            <Input placeholder="Enter payment detail..." />
          </Form.Item>
          
          <Form.Item
            name="uploadDocuments"
            label="Upload Documents"
            rules={[{ required: true, message: 'Please upload a document' }]}
          >
            <Upload
              beforeUpload={() => false}
              onChange={handleFileChange}
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>Select File</Button>
            </Upload>
          </Form.Item>
          
          <Form.Item
            name="remark"
            label="Remarks"
            rules={[{ required: true, message: 'Please enter remarks' }]}
          >
            <TextArea rows={4} placeholder="Enter your remark" />
          </Form.Item>
          
          <Form.Item>
            <div style={{ textAlign: 'right' }}>
              <Space>
                <Button onClick={() => setSalaryModalVisible(false)}>
                  Cancel
                </Button>
                <Button type="primary" htmlType="submit">
                  Add Salary
                </Button>
              </Space>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Salary Modal */}
      <Modal
        title="Employee Salaries"
        open={viewSalaryModalVisible}
        onCancel={() => setViewSalaryModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewSalaryModalVisible(false)}>
            Close
          </Button>
        ]}
        width="90%"
      >
        <Table
          columns={salaryColumns}
          dataSource={
            user?.employee?.employeePaymentSalaries?.map((salary, index) => ({
              ...salary,
              key: salary.id,
              index: index + 1
            })) || []
          }
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: 'No salary records found' }}
        />
      </Modal>

      {/* Salary Receipt Modal */}
      <Modal
        title="Salary Receipt"
        open={salaryReceiptModalVisible}
        onCancel={() => setSalaryReceiptModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setSalaryReceiptModalVisible(false)}>
            Close
          </Button>
        ]}
        width="80%"
        style={{ top: 20 }}
        bodyStyle={{ height: 'calc(90vh - 108px)' }}
      >
        <iframe
          src={`http://localhost:8080/api/user/document/${selectedSalaryDoc}/view`}
          width="100%"
          height="100%"
          style={{ border: 'none' }}
          title="Receipt Preview"
        />
      </Modal>
    </div>
  );
};

export default EmployeeDetail;
