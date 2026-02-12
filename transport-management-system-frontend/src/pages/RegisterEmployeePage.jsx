import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Upload, 
  Button, 
  Card, 
  Typography, 
  Row, 
  Col, 
  message, 
  Divider,
  Alert,
  Space
} from "antd";
import { 
  UploadOutlined, 
  FileOutlined, 
  DeleteOutlined,
  UserAddOutlined 
} from "@ant-design/icons";

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const RegisterEmployeePage = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [selectedState, setSelectedState] = useState("");
  const [cities, setCities] = useState([]);
  const [uploading, setUploading] = useState(false);

  const statesCities = {
    Hanoi: ["Hoan Kiem", "Ba Dinh", "Dong Da", "Cau Giay", "Hai Ba Trung"],
    HoChiMinh: ["District 1", "District 3", "District 7", "Tan Binh", "Go Vap"],
    DaNang: ["Hai Chau", "Thanh Khe", "Son Tra", "Lien Chieu", "Ngu Hanh Son"],
    HaiPhong: ["Ngo Quyen", "Le Chan", "Kien An", "Do Son", "Thuy Nguyen"],
    CanTho: ["Ninh Kieu", "Cai Rang", "Binh Thuy", "O Mon", "Thot Not"],
    QuangNinh: ["Ha Long", "Cam Pha", "Uong Bi", "Mong Cai", "Dong Trieu"],
    ThanhHoa: ["Thanh Hoa City", "Sam Son", "Bim Son", "Nghi Son", "Tinh Gia"],
    NgheAn: ["Vinh", "Cua Lo", "Thai Hoa", "Quynh Luu", "Dien Chau"],
    Hue: ["Hue City", "Huong Thuy", "Huong Tra", "Phong Dien", "Quang Dien"],
    QuangNam: ["Tam Ky", "Hoi An", "Dien Ban", "Nui Thanh", "Thang Binh"],
  };

  const states = Object.keys(statesCities);
  const countries = [
    "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", 
    "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", 
    "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", 
    "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", 
    "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", 
    "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", 
    "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)", 
    "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic", "Denmark", 
    "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", 
    "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", 
    "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", 
    "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", 
    "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", 
    "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", 
    "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", 
    "Korea (North)", "Korea (South)", "Kosovo", "Kuwait", "Kyrgyzstan", 
    "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", 
    "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", 
    "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", 
    "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", 
    "Montenegro", "Morocco", "Mozambique", "Myanmar (Burma)", "Namibia", 
    "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", 
    "Nigeria", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", 
    "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", 
    "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", 
    "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", 
    "Saint Vincent and the Grenadines", "Samoa", "San Marino", 
    "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", 
    "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", 
    "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", 
    "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", 
    "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", 
    "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", 
    "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", 
    "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", 
    "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
  ];

  const handleStateChange = (value) => {
    setSelectedState(value);
    setCities(statesCities[value] || []);
    form.setFieldsValue({ city: "" });
  };

  const handleRoleChange = (value) => {
    // Reset license number if role is not Driver
    if (value !== "Driver") {
      form.setFieldsValue({ licenseNumber: "" });
    }
  };

  // File validation before upload
  const beforeUpload = (file) => {
    // Check file type
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    const isValidType = allowedTypes.includes(file.type);
    if (!isValidType) {
      message.error('You can only upload PDF, Word, Excel, or Image files!');
      return false;
    }

    // Check file size (10MB)
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error('File must be smaller than 10MB!');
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
      if (!selectedFile) {
        message.error("Please upload a document");
        return;
      }

      setUploading(true);
      const formData = new FormData();
      
      // Convert DatePicker values to strings
      const formattedValues = {
        ...values,
        licenseExpiryDate: values.licenseExpiryDate ? values.licenseExpiryDate.format('YYYY-MM-DD') : '',
        workStartDate: values.workStartDate ? values.workStartDate.format('YYYY-MM-DD') : '',
        workEndDate: values.workEndDate ? values.workEndDate.format('YYYY-MM-DD') : '',
      };

      // Append all form values to formData
      Object.keys(formattedValues).forEach(key => {
        if (key !== 'uploadDocuments') {
          formData.append(key, formattedValues[key] || '');
        }
      });

      // Append document file
      formData.append("uploadDocuments", selectedFile);

      const response = await axios.post(
        "http://localhost:8080/api/user/employee/register", 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          }
        }
      );

      if (response.data.success) {
        message.success(response.data.responseMessage || "Employee registered successfully!");
        form.resetFields();
        setSelectedFile(null);
        setFileList([]);
        setTimeout(() => {
          navigate("/home");
        }, 2000);
      } else {
        message.error(response.data.responseMessage || "Failed to register employee");
      }
    } catch (error) {
      console.error("Registration error:", error);
      message.error(
        error.response?.data?.responseMessage || 
        "Server error occurred while registering employee"
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Row justify="center">
        <Col xs={24} sm={24} md={22} lg={20}>
          <Card
            title={
              <Title level={4} style={{ margin: 0, textAlign: 'center', color: '#1890ff' }}>
                <UserAddOutlined style={{ marginRight: 8 }} />
                Register Employee
              </Title>
            }
            bordered={false}
            style={{ borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              initialValues={{ country: "Vietnam" }}
            >
              {/* Personal Information */}
              <Divider orientation="left">Personal Information</Divider>
              
              <Row gutter={16}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="firstName"
                    label="First Name"
                    rules={[{ required: true, message: 'Please enter first name' }]}
                  >
                    <Input placeholder="Enter first name" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="lastName"
                    label="Last Name"
                    rules={[{ required: true, message: 'Please enter last name' }]}
                  >
                    <Input placeholder="Enter last name" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="fullName"
                    label="Full Name"
                    rules={[{ required: true, message: 'Please enter full name' }]}
                  >
                    <Input placeholder="Enter full name" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="emailId"
                    label="Email"
                    rules={[
                      { required: true, message: 'Please enter email' },
                      { type: 'email', message: 'Please enter a valid email' }
                    ]}
                  >
                    <Input placeholder="Enter email" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="phoneNo"
                    label="Phone Number"
                    rules={[{ required: true, message: 'Please enter phone number' }]}
                  >
                    <Input placeholder="Enter phone number" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="panNumber"
                    label="Tax Identification Number (TIN)"
                    rules={[{ required: true, message: 'Please enter TIN' }]}
                  >
                    <Input placeholder="Enter TIN" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="aadharNumber"
                    label="National ID Number"
                    rules={[{ required: true, message: 'Please enter National ID' }]}
                  >
                    <Input placeholder="Enter National ID" />
                  </Form.Item>
                </Col>
              </Row>

              {/* Job Information */}
              <Divider orientation="left">Job Information</Divider>
              
              <Row gutter={16}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="role"
                    label="Role"
                    rules={[{ required: true, message: 'Please select role' }]}
                  >
                    <Select 
                      placeholder="Select role"
                      onChange={handleRoleChange}
                    >
                      <Option value="Driver">Driver</Option>
                      <Option value="Helper">Helper</Option>
                      <Option value="Accountant">Accountant</Option>
                    </Select>
                  </Form.Item>
                </Col>
                
                <Form.Item
                  noStyle
                  shouldUpdate={(prevValues, currentValues) => prevValues.role !== currentValues.role}
                >
                  {({ getFieldValue }) => 
                    getFieldValue('role') === 'Driver' ? (
                      <Col xs={24} sm={12} md={8}>
                        <Form.Item
                          name="licenseNumber"
                          label="License Number"
                          rules={[{ required: true, message: 'Please enter license number' }]}
                        >
                          <Input placeholder="Enter license number" />
                        </Form.Item>
                      </Col>
                    ) : null
                  }
                </Form.Item>

                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="status"
                    label="Status"
                    rules={[{ required: true, message: 'Please select status' }]}
                  >
                    <Select placeholder="Select status">
                      <Option value="Active">Active</Option>
                      <Option value="Inactive">Inactive</Option>
                      <Option value="On Leave">On Leave</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              {/* Address Information */}
              <Divider orientation="left">Address Information</Divider>
              
              <Row gutter={16}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="fullAddress"
                    label="Full Address"
                    rules={[{ required: true, message: 'Please enter address' }]}
                  >
                    <Input placeholder="Enter full address" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="state"
                    label="State"
                    rules={[{ required: true, message: 'Please select state' }]}
                  >
                    <Select 
                      placeholder="Select state"
                      onChange={handleStateChange}
                      showSearch
                    >
                      {states.map((state) => (
                        <Option key={state} value={state}>
                          {state}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="city"
                    label="City"
                    rules={[{ required: true, message: 'Please select city' }]}
                  >
                    <Select 
                      placeholder="Select city"
                      disabled={!selectedState}
                    >
                      {cities.map((city) => (
                        <Option key={city} value={city}>
                          {city}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="pinCode"
                    label="Pin Code"
                    rules={[{ required: true, message: 'Please enter pin code' }]}
                  >
                    <Input placeholder="Enter pin code" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="country"
                    label="Country"
                    rules={[{ required: true, message: 'Please select country' }]}
                  >
                    <Select 
                      placeholder="Select country"
                      showSearch
                      optionFilterProp="children"
                    >
                      {countries.map((country) => (
                        <Option key={country} value={country}>
                          {country}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              {/* Employment Details */}
              <Divider orientation="left">Employment Details</Divider>
              
              <Row gutter={16}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="licenseExpiryDate"
                    label="License Expiry Date"
                    rules={[{ required: true, message: 'Please select license expiry date' }]}
                  >
                    <DatePicker style={{ width: '100%' }} placeholder="Select expiry date" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="workStartDate"
                    label="Work Start Date"
                    rules={[{ required: true, message: 'Please select work start date' }]}
                  >
                    <DatePicker style={{ width: '100%' }} placeholder="Select start date" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="workEndDate"
                    label="Work End Date"
                  >
                    <DatePicker style={{ width: '100%' }} placeholder="Select end date (optional)" />
                  </Form.Item>
                </Col>
              </Row>

              {/* Banking Details */}
              <Divider orientation="left">Banking Details</Divider>
              
              <Row gutter={16}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="accountNumber"
                    label="Account Number"
                    rules={[{ required: true, message: 'Please enter account number' }]}
                  >
                    <Input placeholder="Enter account number" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="ifscNumber"
                    label="IFSC Number"
                    rules={[{ required: true, message: 'Please enter IFSC number' }]}
                  >
                    <Input placeholder="Enter IFSC number" />
                  </Form.Item>
                </Col>
              </Row>

              {/* Documents and Comments */}
              <Divider orientation="left">Documents & Comments</Divider>
              
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="comments"
                    label="Comments"
                  >
                    <TextArea rows={4} placeholder="Enter comments (optional)" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="uploadDocuments"
                    label="Upload Documents"
                    valuePropName="fileList"
                    getValueFromEvent={normFile}
                    rules={[{ required: true, message: 'Please upload documents' }]}
                    extra="Supported formats: PDF, Word, Excel, Images (JPG, PNG). Max size: 10MB"
                  >
                    <Upload.Dragger
                      beforeUpload={beforeUpload}
                      onChange={handleFileChange}
                      onRemove={onRemove}
                      maxCount={1}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                      fileList={fileList}
                      style={{ padding: '20px' }}
                    >
                      <p className="ant-upload-drag-icon">
                        <FileOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
                      </p>
                      <p className="ant-upload-text" style={{ fontSize: 16 }}>
                        Click or drag file to this area to upload
                      </p>
                      <p className="ant-upload-hint">
                        Upload employee documents (ID, License, etc.)
                      </p>
                    </Upload.Dragger>
                  </Form.Item>
                </Col>
              </Row>

              {/* Selected file info */}
              {selectedFile && (
                <Alert
                  message="Selected File"
                  description={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <Text strong>{selectedFile.name}</Text><br/>
                        <Text type="secondary">
                          Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </Text><br/>
                        <Text type="secondary">
                          Type: {selectedFile.type}
                        </Text>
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
                  style={{ marginBottom: 24 }}
                />
              )}

              <Form.Item style={{ textAlign: 'center', marginTop: '32px', marginBottom: 0 }}>
                <Space size="middle">
                  <Button 
                    onClick={() => navigate("/home")}
                    size="large"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="primary" 
                    htmlType="submit"
                    loading={uploading}
                    size="large"
                    disabled={!selectedFile}
                  >
                    {uploading ? 'Registering Employee...' : 'Register Employee'}
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default RegisterEmployeePage;
