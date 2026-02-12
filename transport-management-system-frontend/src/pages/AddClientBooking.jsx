import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  Upload,
  message,
  Row,
  Col,
  Card,
  Typography,
  Alert,
  Space,
  Divider,
} from "antd";
import {
  UploadOutlined,
  FileOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

const AddClientBooking = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [allEmployee, setAllEmployee] = useState([]);
  const [clients, setClients] = useState([]);
  const [fromClientBranches, setFromClientBranches] = useState([]);
  const [toClientBranches, setToClientBranches] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const admin = JSON.parse(sessionStorage.getItem("active-admin"));
    const user = JSON.parse(sessionStorage.getItem("active-user"));

    const activeUser = admin || user;

    if (activeUser) {
      setCurrentUser(activeUser);
    } else {
      message.error("You must be logged in to create a booking.");
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientResponse, userResponse, vehicleResponse] =
          await Promise.all([
            axios.get("http://localhost:8080/api/transport/client/fetch/all"),
            axios.get(
              "http://localhost:8080/api/user/fetch/employees?role=Driver&status=Active"
            ),
            axios.get("http://localhost:8080/api/transport/vehicle/fetch/all"),
          ]);

        setClients(clientResponse.data.clients || []);
        setAllEmployee(userResponse.data.users || []);
        setVehicles(vehicleResponse.data.vehicles || []);
      } catch (error) {
        console.error("Fetch error:", error);
        message.error("Failed to fetch initial data");
      }
    };

    fetchData();
  }, []);

  const handleFromClientChange = (value) => {
    const selectedClient = clients.find(
      (client) => client.id === parseInt(value)
    );
    setFromClientBranches(selectedClient ? selectedClient.branches : []);
    form.setFieldsValue({ bookingPointStationId: undefined });
  };

  const handleToClientChange = (value) => {
    const selectedClient = clients.find(
      (client) => client.id === parseInt(value)
    );
    setToClientBranches(selectedClient ? selectedClient.branches : []);
    form.setFieldsValue({ deliveryPointStationId: undefined });
  };

  const convertToEpochTime = (dateObj) => {
    return dateObj ? dateObj.valueOf() : null;
  };

  // File validation before upload
  const beforeUpload = (file) => {
    // Check file type
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    const isValidType = allowedTypes.includes(file.type);
    if (!isValidType) {
      message.error("You can only upload PDF, Word, Excel, or Image files!");
      return false;
    }

    // Check file size (10MB)
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error("File must be smaller than 10MB!");
      return false;
    }

    return false; // Prevent auto upload
  };

  // Handle file change
  const handleFileChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);

    if (newFileList.length > 0) {
      const file = newFileList[0];
      setSelectedFile(file.originFileObj || file);
    } else {
      setSelectedFile(null);
    }
  };

  // Handle file remove
  const onRemove = () => {
    setSelectedFile(null);
    setFileList([]);
  };

  // Normalize file for Form validation
  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const onFinish = async (values) => {
    try {
      // Validate if file is selected
      if (!selectedFile) {
        message.error("Please upload a document");
        return;
      }

      setUploading(true);
      const formData = new FormData();

      // Add all form values to FormData
      Object.keys(values).forEach((key) => {
        if (
          key === "startDateTime" ||
          key === "deliveredDateTime" ||
          key === "paymentDueDate"
        ) {
          formData.append(
            key,
            values[key] ? convertToEpochTime(values[key]) : ""
          );
        } else if (key !== "document") {
          formData.append(key, values[key] || "");
        }
      });

      // Add the file
      formData.append("document", selectedFile);
      formData.append("createdByUserId", currentUser.id);
      const response = await axios.post(
        "http://localhost:8080/api/transport/client/booking/add",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        message.success(
          response.data.responseMessage || "Booking added successfully!"
        );
        form.resetFields();
        setSelectedFile(null);
        setFileList([]);
        setTimeout(() => {
          navigate("/home");
        }, 2000);
      } else {
        message.error(response.data.responseMessage || "Failed to add booking");
      }
    } catch (error) {
      console.error("Submit error:", error);
      message.error(
        error.response?.data?.responseMessage ||
          "Server error occurred while adding booking"
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      style={{
        padding: "24px",
        backgroundColor: "#f5f5f5",
        minHeight: "100vh",
      }}
    >
      <Card style={{ maxWidth: 1200, margin: "0 auto", borderRadius: 12 }}>
        <Title
          level={4}
          style={{
            textAlign: "center",
            marginBottom: "24px",
            color: "#1890ff",
          }}
        >
          Add Client Order Booking
        </Title>

        <Form
          form={form}
          name="clientBookingForm"
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            transportationMode: "Road",
          }}
        >
          <Row gutter={16}>
            {/* Basic Information */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="name"
                label="Booking Name"
                rules={[
                  { required: true, message: "Please enter booking name" },
                ]}
              >
                <Input placeholder="Enter booking name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="startDateTime"
                label="Start Date Time"
                rules={[
                  {
                    required: true,
                    message: "Please select start date and time",
                  },
                ]}
              >
                <DatePicker
                  showTime
                  format="YYYY-MM-DD HH:mm:ss"
                  style={{ width: "100%" }}
                  placeholder="Select start date time"
                />
              </Form.Item>
            </Col>

            {/* Client Information */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="fromClientId"
                label="Consignor / Sender"
                rules={[{ required: true, message: "Please select consignor" }]}
              >
                <Select
                  onChange={handleFromClientChange}
                  placeholder="Select Consignor"
                  showSearch
                  filterOption={(input, option) =>
                    option.children
                      .toLowerCase()
                      .indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {clients.map((client) => (
                    <Option key={client.id} value={client.id}>
                      {client.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="bookingPointStationId"
                label="Booking Point Station"
                rules={[
                  { required: true, message: "Please select booking point" },
                ]}
              >
                <Select placeholder="Select Branch">
                  {fromClientBranches.map((branch) => (
                    <Option key={branch.id} value={branch.id}>
                      {branch.state +
                        "-" +
                        branch.city +
                        "- [" +
                        branch.fullAddress +
                        "]"}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="toClientId"
                label="Consignee"
                rules={[{ required: true, message: "Please select consignee" }]}
              >
                <Select
                  onChange={handleToClientChange}
                  placeholder="Select Consignee"
                  showSearch
                  filterOption={(input, option) =>
                    option.children
                      .toLowerCase()
                      .indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {clients.map((client) => (
                    <Option key={client.id} value={client.id}>
                      {client.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="deliveryPointStationId"
                label="Delivery Point Station"
                rules={[
                  { required: true, message: "Please select delivery point" },
                ]}
              >
                <Select placeholder="Select Branch">
                  {toClientBranches.map((branch) => (
                    <Option key={branch.id} value={branch.id}>
                      {branch.state +
                        "-" +
                        branch.city +
                        "- [" +
                        branch.fullAddress +
                        "]"}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Vehicle and Driver */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="vehicleId"
                label="Vehicle"
                rules={[{ required: true, message: "Please select vehicle" }]}
              >
                <Select
                  placeholder="Select Vehicle"
                  showSearch
                  filterOption={(input, option) =>
                    option.children
                      .toLowerCase()
                      .indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {vehicles.map((vehicle) => (
                    <Option key={vehicle.id} value={vehicle.id}>
                      {vehicle.name + " [" + vehicle.vehicleNumber + "]"}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="employeeId"
                label="Driver"
                rules={[{ required: true, message: "Please select driver" }]}
              >
                <Select
                  placeholder="Select Driver"
                  showSearch
                  filterOption={(input, option) =>
                    option.children
                      .toLowerCase()
                      .indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {allEmployee.map((employee) => (
                    <Option key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Odometer Readings */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="startKm"
                label="Starting Odometer (KM)"
                rules={[
                  { required: true, message: "Please enter starting odometer" },
                ]}
              >
                <Input type="number" placeholder="Enter starting KM" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="closeKm"
                label="Ending Odometer (KM)"
                rules={[
                  { required: true, message: "Please enter ending odometer" },
                ]}
              >
                <Input type="number" placeholder="Enter ending KM" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="totalKm"
                label="Distance Traveled (KM)"
                rules={[
                  { required: true, message: "Please enter distance traveled" },
                ]}
              >
                <Input type="number" placeholder="Enter total KM" />
              </Form.Item>
            </Col>

            {/* Invoice Information */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="invoiceName"
                label="Invoice Name"
                rules={[
                  { required: true, message: "Please enter invoice name" },
                ]}
              >
                <Input placeholder="Enter invoice name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="invoiceNumber"
                label="Invoice Number"
                rules={[
                  { required: true, message: "Please enter invoice number" },
                ]}
              >
                <Input placeholder="Enter invoice number" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="paymentDueDate"
                label="Payment Due Date"
                rules={[
                  { required: true, message: "Please select payment due date" },
                ]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  placeholder="Select due date"
                />
              </Form.Item>
            </Col>

            {/* Vendor and Transportation */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="vendorName"
                label="Vendor Type"
                rules={[
                  { required: true, message: "Please select vendor type" },
                ]}
              >
                <Select placeholder="Select Vendor Type">
                  <Option value="Self">Self</Option>
                  <Option value="Third Party">Third Party</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="transportationMode"
                label="Transportation Mode"
                rules={[
                  {
                    required: true,
                    message: "Please select transportation mode",
                  },
                ]}
              >
                <Select>
                  <Option value="Road">Road</Option>
                  <Option value="Rail">Rail</Option>
                  <Option value="Air">Air</Option>
                  <Option value="Sea">Sea</Option>
                </Select>
              </Form.Item>
            </Col>

            {/* Payment Information */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="paidBy"
                label="Paid By"
                rules={[{ required: true, message: "Please select who pays" }]}
              >
                <Select placeholder="Select Paid By">
                  <Option value="Consignore">Consignore</Option>
                  <Option value="Consignee">Consignee</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="taxPaidBy"
                label="Tax Paid By"
                rules={[
                  { required: true, message: "Please select who pays tax" },
                ]}
              >
                <Select placeholder="Select Tax Paid By">
                  <Option value="Consignore">Consignore</Option>
                  <Option value="Consignee">Consignee</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="paymentPaidBy"
                label="Payment Paid By"
                rules={[
                  { required: true, message: "Please select who pays payment" },
                ]}
              >
                <Select placeholder="Select Payment Paid By">
                  <Option value="Consignore">Consignore</Option>
                  <Option value="Consignee">Consignee</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="paymentStatus"
                label="Payment Status"
                rules={[
                  { required: true, message: "Please select payment status" },
                ]}
              >
                <Select placeholder="Select Payment Status">
                  <Option value="Pending">Pending</Option>
                  <Option value="Not Paid">Not Paid</Option>
                  <Option value="Paid">Paid</Option>
                  <Option value="Partial Paid">Partial Paid</Option>
                  <Option value="Done">Done</Option>
                </Select>
              </Form.Item>
            </Col>

            {/* Delivery Information */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="deliveredDateTime"
                label="Delivery Date Time"
                rules={[
                  {
                    required: true,
                    message: "Please select delivery date and time",
                  },
                ]}
              >
                <DatePicker
                  showTime
                  format="YYYY-MM-DD HH:mm:ss"
                  style={{ width: "100%" }}
                  placeholder="Select delivery date time"
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="deliveryStatus"
                label="Delivery Status"
                rules={[
                  { required: true, message: "Please select delivery status" },
                ]}
              >
                <Select placeholder="Select Delivery Status">
                  <Option value="Pending">Pending</Option>
                  <Option value="In Transit">In Transit</Option>
                  <Option value="Delivered">Delivered</Option>
                  <Option value="Failed">Failed</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="status"
                label="Order Status"
                rules={[
                  { required: true, message: "Please select order status" },
                ]}
              >
                <Select placeholder="Select Status">
                  <Option value="Open">Open</Option>
                  <Option value="Closed">Closed</Option>
                  <Option value="Cancelled">Cancelled</Option>
                </Select>
              </Form.Item>
            </Col>

            {/* Enhanced Document Upload */}
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="document"
                label="Upload Document"
                valuePropName="fileList"
                getValueFromEvent={normFile}
                rules={[
                  { required: true, message: "Please upload a document" },
                ]}
                extra="Supported formats: PDF, Word, Excel, Images (JPG, PNG). Max size: 10MB"
              >
                <Upload.Dragger
                  beforeUpload={beforeUpload}
                  onChange={handleFileChange}
                  onRemove={onRemove}
                  maxCount={1}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                  fileList={fileList}
                  style={{ padding: "20px" }}
                >
                  <p className="ant-upload-drag-icon">
                    <FileOutlined
                      style={{ fontSize: "48px", color: "#1890ff" }}
                    />
                  </p>
                  <p className="ant-upload-text" style={{ fontSize: 16 }}>
                    Click or drag file to this area to upload
                  </p>
                  <p className="ant-upload-hint">
                    Upload booking document (Invoice, Receipt, etc.)
                  </p>
                </Upload.Dragger>
              </Form.Item>
            </Col>

            {/* Selected file info */}
            {selectedFile && (
              <Col xs={24}>
                <Alert
                  message="Selected File"
                  description={
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <Text strong>{selectedFile.name}</Text>
                        <br />
                        <Text type="secondary">
                          Size: {(selectedFile.size / 1024 / 1024).toFixed(2)}{" "}
                          MB
                        </Text>
                        <br />
                        <Text type="secondary">Type: {selectedFile.type}</Text>
                      </div>
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={onRemove}
                        size="small"
                      >
                        Remove
                      </Button>
                    </div>
                  }
                  type="success"
                  style={{ marginBottom: 16 }}
                />
              </Col>
            )}

            {/* Comment */}
            <Col xs={24}>
              <Form.Item
                name="comment"
                label="Comment"
                rules={[{ required: true, message: "Please enter a comment" }]}
              >
                <TextArea
                  rows={4}
                  placeholder="Enter booking comments, special instructions, etc."
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Form.Item
            style={{ textAlign: "center", marginTop: "24px", marginBottom: 0 }}
          >
            <Space size="middle">
              <Button onClick={() => navigate("/home")} size="large">
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={uploading}
                size="large"
                disabled={!selectedFile}
              >
                {uploading ? "Adding Booking..." : "Add Booking"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default AddClientBooking;
