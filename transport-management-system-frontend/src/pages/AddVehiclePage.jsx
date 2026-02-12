import React, { useState } from 'react';
import { Form, Input, Select, DatePicker, Upload, Button, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';

const { TextArea } = Input;
const { Option } = Select;

const AddVehiclePage = () => {
  const [form] = Form.useForm();
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const onFinish = (values) => {
    if (!values) {
      message.error('Invalid input!');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    
    // Add all form fields to FormData
    Object.keys(values).forEach(key => {
      if (key !== 'uploadDocuments') {
        // Handle DatePicker values
        if (values[key] && moment.isMoment(values[key])) {
          formData.append(key, values[key].format('YYYY-MM-DD'));
        } else if (values[key] !== undefined && values[key] !== null) {
          formData.append(key, values[key]);
        }
      }
    });
    
    // Add file if selected
    if (selectedImage) {
      formData.append('uploadDocuments', selectedImage);
    }

    // Configure headers for multipart/form-data
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30 seconds timeout
    };

    axios
      .post("http://localhost:8080/api/transport/vehicle/add", formData, config)
      .then((resp) => {
        const response = resp.data;

        if (response.success) {
          message.success(response.responseMessage || 'Vehicle added successfully!');
          form.resetFields();
          setSelectedImage(null);
        } else {
          message.error(response.responseMessage || 'Failed to add vehicle!');
        }
      })
      .catch((error) => {
        console.error('Upload error:', error);
        
        if (error.response) {
          // Server responded with error status
          const errorMessage = error.response.data?.responseMessage || 
                              error.response.data?.message || 
                              `Server error: ${error.response.status}`;
          message.error(errorMessage);
        } else if (error.request) {
          // Request was made but no response received
          message.error("Unable to connect to server. Please check your network connection.");
        } else {
          // Something else happened
          message.error("An unexpected error occurred.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const handleUpload = (info) => {
    const { file } = info;
    
    // File validation
    if (file) {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        message.error('File is too large! Please select a file smaller than 10MB');
        return false;
      }
      
      // Check file type
      const allowedTypes = [
        'image/jpeg', 
        'image/png', 
        'image/jpg',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        message.error('Only JPG, PNG, PDF, or Word files are allowed');
        return false;
      }
      
      // Set selected image
      setSelectedImage(file.originFileObj || file);
      message.success(`${file.name} selected successfully`);
    }
    
    return true;
  };

  const beforeUpload = (file) => {
    return false; // Prevent automatic upload
  };

  const onRemove = () => {
    setSelectedImage(null);
    message.info('File removed');
  };

  return (
    <div className="container">
      <div className="card shadow-lg mt-4 mb-4">
        <div className="card-header text-center">
          <h5>Add Vehicle</h5>
        </div>
        <div className="card-body">
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            scrollToFirstError
          >
            <div className="row">
              <div className="col-md-3">
                <Form.Item
                  label="Vehicle Name"
                  name="name"
                  rules={[
                    { required: true, message: 'Please enter vehicle name' },
                    { min: 2, message: 'Vehicle name must be at least 2 characters' }
                  ]}
                >
                  <Input placeholder="Enter vehicle name" />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Vehicle Number"
                  name="vehicleNumber"
                  rules={[
                    { required: true, message: 'Please enter vehicle number' },
                    { pattern: /^[A-Z0-9-]+$/, message: 'Vehicle number should contain only uppercase letters, numbers and hyphens' }
                  ]}
                >
                  <Input placeholder="Enter vehicle number" style={{ textTransform: 'uppercase' }} />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Company Name"
                  name="companyName"
                  rules={[{ required: true, message: 'Please enter company name' }]}
                >
                  <Input placeholder="Enter company name" />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Driver's License"
                  name="passingType"
                  rules={[{ required: true, message: 'Please select license type' }]}
                >
                  <Select placeholder="Select license type">
                    <Option value="8 Ton">8 Ton</Option>
                    <Option value="10 Ton">10 Ton</Option>
                    <Option value="20 Ton">20 Ton</Option>
                  </Select>
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Registration Number"
                  name="registrationNumber"
                  rules={[{ required: true, message: 'Please enter registration number' }]}
                >
                  <Input placeholder="Enter registration number" />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Insurance Start Date"
                  name="insuranceStartDate"
                  rules={[{ required: true, message: 'Please select insurance start date' }]}
                >
                  <DatePicker 
                    style={{ width: '100%' }} 
                    placeholder="Select start date"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Insurance Expiry Date"
                  name="expireInsuranceDate"
                  rules={[{ required: true, message: 'Please select insurance expiry date' }]}
                >
                  <DatePicker 
                    style={{ width: '100%' }} 
                    placeholder="Select expiry date"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Vehicle Inspection Expiry Date"
                  name="smokeTestExpireDate"
                  rules={[{ required: true, message: 'Please select inspection expiry date' }]}
                >
                  <DatePicker 
                    style={{ width: '100%' }} 
                    placeholder="Select inspection expiry date"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Permit Number"
                  name="permitNumber"
                  rules={[{ required: true, message: 'Please enter permit number' }]}
                >
                  <Input placeholder="Enter permit number" />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Permit Expiry Date"
                  name="permitExpireDate"
                  rules={[{ required: true, message: 'Please select permit expiry date' }]}
                >
                  <DatePicker 
                    style={{ width: '100%' }} 
                    placeholder="Select permit expiry date"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Gare Box Expiry Date"
                  name="gareBoxExpireDate"
                  rules={[{ required: true, message: 'Please select gare box expiry date' }]}
                >
                  <DatePicker 
                    style={{ width: '100%' }} 
                    placeholder="Select gare box expiry date"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Oil Change Date"
                  name="oilChangeDate"
                  rules={[{ required: true, message: 'Please select oil change date' }]}
                >
                  <DatePicker 
                    style={{ width: '100%' }} 
                    placeholder="Select oil change date"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Vehicle Purchase Date"
                  name="vehiclePurchaseDate"
                  rules={[{ required: true, message: 'Please select purchase date' }]}
                >
                  <DatePicker 
                    style={{ width: '100%' }} 
                    placeholder="Select purchase date"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
                <Form.Item
                  label="Remarks"
                  name="remark"
                >
                  <TextArea 
                    rows={2} 
                    placeholder="Enter remarks..." 
                    maxLength={500}
                    showCount
                  />
                </Form.Item>
              </div>
              
              <div className="col-md-3">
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
                  {selectedImage && (
                    <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
                      Selected: {selectedImage.name}
                    </div>
                  )}
                </Form.Item>
              </div>
            </div>
            
            <div className="text-center">
              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={loading}
                  size="large"
                  style={{ minWidth: '120px' }}
                >
                  {loading ? 'Adding...' : 'Add Vehicle'}
                </Button>
              </Form.Item>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default AddVehiclePage;
