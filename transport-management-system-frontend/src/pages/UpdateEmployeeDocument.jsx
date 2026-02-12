import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { 
  Card, 
  Typography, 
  Form, 
  Upload, 
  Button, 
  message, 
  Space,
  Alert,
  Divider
} from "antd";
import { 
  UploadOutlined, 
  FileOutlined, 
  ArrowLeftOutlined,
  DeleteOutlined,
  UserOutlined
} from "@ant-design/icons";

const { Title, Text } = Typography;

const UpdateEmployeeDocument = () => {
  const location = useLocation();
  const [user] = useState(location.state);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [fileList, setFileList] = useState([]);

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

  const updateEmployeeDocument = async () => {
    try {
      // Validate form first
      await form.validateFields();
      
      if (!selectedFile) {
        message.error("Please select a document to upload");
        return;
      }

      setUploading(true);
      const formData = new FormData();
      formData.append("employeeId", user.employee?.id || user.id);
      formData.append("uploadDocuments", selectedFile);

      const response = await axios.put(
        "http://localhost:8080/api/user/employee/document/update",
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        message.success(response.data.responseMessage || "Employee document updated successfully!");
        setTimeout(() => {
          navigate(`/admin/employee/${user.id}/detail`);
        }, 2000);
      } else {
        message.error(response.data.responseMessage || "Failed to update employee document");
      }
    } catch (error) {
      console.error("Update error:", error);
      if (error.response?.status === 401) {
        message.error("Unauthorized. Please login again.");
        navigate("/login");
      } else {
        message.error(
          error.response?.data?.responseMessage || 
          "Server error occurred while updating employee document"
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const goBack = () => {
    navigate(`/admin/employee/${user.id}/detail`);
  };

  return (
    <div style={{ 
      padding: '24px', 
      display: 'flex', 
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    }}>
      <Card 
        style={{ 
          width: '100%', 
          maxWidth: 600, 
          borderRadius: 12,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}
        bordered={false}
      >
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />} 
            onClick={goBack}
            style={{ marginBottom: 16 }}
          >
            Back to Employee Details
          </Button>
          
          <Title level={3} style={{ textAlign: 'center', margin: 0, color: '#1890ff' }}>
            Update Employee Document
          </Title>
        </div>

        {/* Employee Info */}
        {user && (
          <Alert
            message="Employee Information"
            description={
              <div>
                <Text strong>Employee ID: </Text>{user.employee?.id || user.id}<br/>
                <Text strong>Name: </Text>{user.firstName} {user.lastName}<br/>
                <Text strong>Email: </Text>{user.emailId || 'N/A'}<br/>
                <Text strong>Role: </Text>{user.role || user.employee?.role || 'N/A'}<br/>
                <Text strong>Status: </Text>{user.status || user.employee?.status || 'N/A'}
              </div>
            }
            type="info"
            showIcon
            icon={<UserOutlined />}
            style={{ marginBottom: 24 }}
          />
        )}

        <Divider />
        
        <Form 
          form={form}
          layout="vertical"
          onFinish={updateEmployeeDocument}
        >
          <Form.Item 
            label={<Text strong style={{ fontSize: 16 }}>Upload New Document</Text>}
            name="document"
            valuePropName="fileList"
            getValueFromEvent={normFile}
            rules={[{ required: true, message: 'Please select a document to upload' }]}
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
                Select a document to replace the current employee document
              </p>
            </Upload.Dragger>
          </Form.Item>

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

          <Form.Item style={{ textAlign: 'center', marginTop: 32, marginBottom: 0 }}>
            <Space size="middle">
              <Button 
                onClick={goBack}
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
                {uploading ? 'Updating Document...' : 'Update Document'}
              </Button>
            </Space>
          </Form.Item>
        </Form>

        {/* Additional Info */}
        <Divider />
        <Alert
          message="Important Note"
          description="Uploading a new document will replace the existing employee document. This action cannot be undone. Make sure the document contains all necessary employee information and certifications."
          type="warning"
          showIcon
          style={{ marginTop: 16 }}
        />
      </Card>
    </div>
  );
};

export default UpdateEmployeeDocument;
