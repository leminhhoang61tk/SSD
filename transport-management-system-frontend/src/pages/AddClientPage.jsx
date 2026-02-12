import React, { useState } from "react";
import {
  Form,
  Input,
  Select,
  Button,
  Upload,
  message,
  Card,
  Row,
  Col,
  Typography
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const { TextArea } = Input;
const { Title } = Typography;
const { Option } = Select;

const AddClientPage = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [showGstFields, setShowGstFields] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const onGstChange = (value) => {
    setShowGstFields(value === "Yes");
  };

  // Handle file upload before upload
  const beforeUpload = (file) => {
    // Check file type
    const allowedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    const isValidType = allowedTypes.includes(file.type);
    if (!isValidType) {
      message.error('You can only upload JPG, PNG, PDF, DOC, DOCX files!');
      return false;
    }

    // Check file size (5MB)
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('File must be smaller than 5MB!');
      return false;
    }

    return false; // Prevent auto upload
  };

  // Handle upload change
  const handleUpload = ({ fileList }) => {
    if (fileList.length > 0) {
      setSelectedFile(fileList[0]);
    } else {
      setSelectedFile(null);
    }
  };

  // Handle file remove
  const onRemove = () => {
    setSelectedFile(null);
  };

  // Normalize file for Form.Item
  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const onFinish = async (values) => {
    setLoading(true);
    
    const formData = new FormData();

    // Append all form values to formData
    Object.keys(values).forEach(key => {
      if (key === "uploadDocuments") {
        // Handle file upload
        if (values.uploadDocuments && values.uploadDocuments.length > 0) {
          const file = values.uploadDocuments[0];
          if (file.originFileObj) {
            formData.append("uploadDocuments", file.originFileObj);
          }
        }
      } else {
        formData.append(key, values[key] || '');
      }
    });

    try {
      const response = await axios.post(
        "http://localhost:8080/api/transport/client/add", 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          }
        }
      );

      if (response.data.success) {
        message.success(response.data.responseMessage || "Client added successfully!");
        form.resetFields();
        setSelectedFile(null);
        setTimeout(() => {
          navigate("/home");
        }, 2000);
      } else {
        message.error(response.data.responseMessage || "Failed to add client");
      }
    } catch (error) {
      console.error("Upload error:", error);
      message.error(
        error.response?.data?.responseMessage || 
        "Server error occurred while adding client"
      );
    } finally {
      setLoading(false);
    }
  };

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
    message.error("Please fill all required fields correctly");
  };

  return (
    <Row justify="center" className="mt-4 mb-4">
      <Col xs={24} sm={24} md={20} lg={18} xl={16}>
        <Card
          title={<Title level={4} style={{ margin: 0, textAlign: "center" }}>Add Client</Title>}
          className="shadow-lg"
        >
          <Form
            form={form}
            name="addClient"
            layout="vertical"
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            initialValues={{
              gstApplicable: "No"
            }}
          >
            <Row gutter={16}>
              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="Name"
                  name="name"
                  rules={[{ required: true, message: "Please enter client name" }]}
                >
                  <Input placeholder="Enter client name" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="Pin Code"
                  name="pinCode"
                  rules={[{ required: true, message: "Please enter pin code" }]}
                >
                  <Input placeholder="Enter pin code" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="State"
                  name="state"
                  rules={[{ required: true, message: "Please select a state" }]}
                >
                  <Select placeholder="Select state" showSearch>
                    <Option value="An Giang">An Giang</Option>
                    <Option value="Ba Ria - Vung Tau">Ba Ria - Vung Tau</Option>
                    <Option value="Bac Giang">Bac Giang</Option>
                    <Option value="Bac Kan">Bac Kan</Option>
                    <Option value="Bac Lieu">Bac Lieu</Option>
                    <Option value="Bac Ninh">Bac Ninh</Option>
                    <Option value="Ben Tre">Ben Tre</Option>
                    <Option value="Binh Dinh">Binh Dinh</Option>
                    <Option value="Binh Duong">Binh Duong</Option>
                    <Option value="Binh Phuoc">Binh Phuoc</Option>
                    <Option value="Binh Thuan">Binh Thuan</Option>
                    <Option value="Ca Mau">Ca Mau</Option>
                    <Option value="Can Tho">Can Tho</Option>
                    <Option value="Cao Bang">Cao Bang</Option>
                    <Option value="Da Nang">Da Nang</Option>
                    <Option value="Dak Lak">Dak Lak</Option>
                    <Option value="Dak Nong">Dak Nong</Option>
                    <Option value="Dien Bien">Dien Bien</Option>
                    <Option value="Dong Nai">Dong Nai</Option>
                    <Option value="Dong Thap">Dong Thap</Option>
                    <Option value="Gia Lai">Gia Lai</Option>
                    <Option value="Ha Giang">Ha Giang</Option>
                    <Option value="Ha Nam">Ha Nam</Option>
                    <Option value="Ha Noi">Ha Noi</Option>
                    <Option value="Ha Tinh">Ha Tinh</Option>
                    <Option value="Hai Duong">Hai Duong</Option>
                    <Option value="Hai Phong">Hai Phong</Option>
                    <Option value="Hau Giang">Hau Giang</Option>
                    <Option value="Hoa Binh">Hoa Binh</Option>
                    <Option value="Hung Yen">Hung Yen</Option>
                    <Option value="Khanh Hoa">Khanh Hoa</Option>
                    <Option value="Kien Giang">Kien Giang</Option>
                    <Option value="Kon Tum">Kon Tum</Option>
                    <Option value="Lai Chau">Lai Chau</Option>
                    <Option value="Lam Dong">Lam Dong</Option>
                    <Option value="Lang Son">Lang Son</Option>
                    <Option value="Lao Cai">Lao Cai</Option>
                    <Option value="Long An">Long An</Option>
                    <Option value="Nam Dinh">Nam Dinh</Option>
                    <Option value="Nghe An">Nghe An</Option>
                    <Option value="Ninh Binh">Ninh Binh</Option>
                    <Option value="Ninh Thuan">Ninh Thuan</Option>
                    <Option value="Phu Tho">Phu Tho</Option>
                    <Option value="Phu Yen">Phu Yen</Option>
                    <Option value="Quang Binh">Quang Binh</Option>
                    <Option value="Quang Nam">Quang Nam</Option>
                    <Option value="Quang Ngai">Quang Ngai</Option>
                    <Option value="Quang Ninh">Quang Ninh</Option>
                    <Option value="Quang Tri">Quang Tri</Option>
                    <Option value="Soc Trang">Soc Trang</Option>
                    <Option value="Son La">Son La</Option>
                    <Option value="Tay Ninh">Tay Ninh</Option>
                    <Option value="Thai Binh">Thai Binh</Option>
                    <Option value="Thai Nguyen">Thai Nguyen</Option>
                    <Option value="Thanh Hoa">Thanh Hoa</Option>
                    <Option value="Thua Thien Hue">Thua Thien Hue</Option>
                    <Option value="Tien Giang">Tien Giang</Option>
                    <Option value="Ho Chi Minh City">Ho Chi Minh City</Option>
                    <Option value="Tra Vinh">Tra Vinh</Option>
                    <Option value="Tuyen Quang">Tuyen Quang</Option>
                    <Option value="Vinh Long">Vinh Long</Option>
                    <Option value="Vinh Phuc">Vinh Phuc</Option>
                    <Option value="Yen Bai">Yen Bai</Option>
                    <Option value="Phu Quoc">Phu Quoc</Option>
                  </Select>
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="Contact Number"
                  name="contactNumber"
                  rules={[{ required: true, message: "Please enter contact number" }]}
                >
                  <Input placeholder="Enter contact number" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="Contact Name"
                  name="contactName"
                  rules={[{ required: true, message: "Please enter contact name" }]}
                >
                  <Input placeholder="Enter contact name" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="GST Applicable"
                  name="gstApplicable"
                  rules={[{ required: true, message: "Please select GST applicability" }]}
                >
                  <Select onChange={onGstChange} placeholder="Select GST applicability">
                    <Option value="Yes">Yes</Option>
                    <Option value="No">No</Option>
                  </Select>
                </Form.Item>
              </Col>

              {showGstFields && (
                <>
                  <Col xs={24} sm={12} md={8}>
                    <Form.Item
                      label="GST Number"
                      name="gstNumber"
                      rules={[{ required: true, message: "Please enter GST number" }]}
                    >
                      <Input placeholder="Enter GST number" />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} md={8}>
                    <Form.Item
                      label="CGST Rate"
                      name="cgstRate"
                      rules={[{ required: true, message: "Please enter CGST rate" }]}
                    >
                      <Input placeholder="Enter CGST rate (%)" type="number" />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} md={8}>
                    <Form.Item
                      label="SGST Rate"
                      name="sgstRate"
                      rules={[{ required: true, message: "Please enter SGST rate" }]}
                    >
                      <Input placeholder="Enter SGST rate (%)" type="number" />
                    </Form.Item>
                  </Col>
                </>
              )}

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="Comments"
                  name="comments"
                >
                  <TextArea rows={3} placeholder="Enter comments (optional)" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="Upload Documents"
                  name="uploadDocuments"
                  valuePropName="fileList"
                  getValueFromEvent={normFile}
                  rules={[{ required: true, message: 'Please upload documents' }]}
                >
                  <Upload 
                    beforeUpload={beforeUpload}
                    onChange={handleUpload}
                    onRemove={onRemove}
                    maxCount={1}
                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                    listType="text"
                  >
                    <Button icon={<UploadOutlined />} disabled={loading}>
                      Select File
                    </Button>
                  </Upload>
                  {selectedFile && (
                    <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
                      Selected: {selectedFile.name}
                    </div>
                  )}
                </Form.Item>
              </Col>
            </Row>

            <Row justify="center" style={{ marginTop: 32 }}>
              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit"
                  loading={loading}
                  size="large"
                >
                  {loading ? 'Adding Client...' : 'Add Client'}
                </Button>
              </Form.Item>
            </Row>
          </Form>
        </Card>
      </Col>
    </Row>
  );
};

export default AddClientPage;
