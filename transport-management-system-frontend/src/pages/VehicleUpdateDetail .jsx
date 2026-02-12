import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Button, 
  Card, 
  Typography, 
  message, 
  Row, 
  Col, 
  InputNumber
} from "antd";
import moment from "moment";

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const VehicleUpdateDetail = () => {
  const { vehicleId } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const admin = JSON.parse(sessionStorage.getItem("active-admin"));
  const admin_jwtToken = sessionStorage.getItem("admin-jwtToken");

  const transporter = JSON.parse(sessionStorage.getItem("active-transporter"));
  const transporter_jwtToken = sessionStorage.getItem("transporter-jwtToken");

  useEffect(() => {
    const fetchVehicleData = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/transport/vehicle/fetch?vehicleId=${vehicleId}`
        );
        
        if (response.data && response.data.vehicles && response.data.vehicles.length > 0) {
          const vehicleData = response.data.vehicles[0];
          
          // Format dates for DatePicker
          const formattedData = {
            ...vehicleData,
            insuranceStartDate: vehicleData.insuranceStartDate ? moment(vehicleData.insuranceStartDate) : null,
            expireInsuranceDate: vehicleData.expireInsuranceDate ? moment(vehicleData.expireInsuranceDate) : null,
            smokeTestExpireDate: vehicleData.smokeTestExpireDate ? moment(vehicleData.smokeTestExpireDate) : null,
            permitExpireDate: vehicleData.permitExpireDate ? moment(vehicleData.permitExpireDate) : null,
            gareBoxExpireDate: vehicleData.gareBoxExpireDate ? moment(vehicleData.gareBoxExpireDate) : null,
            oilChangeDate: vehicleData.oilChangeDate ? moment(vehicleData.oilChangeDate) : null,
            vehiclePurchaseDate: vehicleData.vehiclePurchaseDate ? moment(vehicleData.vehiclePurchaseDate) : null,
          };
          
          form.setFieldsValue(formattedData);
        }
      } catch (error) {
        console.error("Error fetching vehicle data:", error);
        message.error("Failed to load vehicle data");
      }
    };

    fetchVehicleData();
  }, [vehicleId, form]);

  const onFinish = (values) => {
    setLoading(true);
    
    // Format dates back to string format for API
    const formattedValues = {
      ...values,
      id: vehicleId,
      insuranceStartDate: values.insuranceStartDate ? values.insuranceStartDate.format('YYYY-MM-DD') : null,
      expireInsuranceDate: values.expireInsuranceDate ? values.expireInsuranceDate.format('YYYY-MM-DD') : null,
      smokeTestExpireDate: values.smokeTestExpireDate ? values.smokeTestExpireDate.format('YYYY-MM-DD') : null,
      permitExpireDate: values.permitExpireDate ? values.permitExpireDate.format('YYYY-MM-DD') : null,
      gareBoxExpireDate: values.gareBoxExpireDate ? values.gareBoxExpireDate.format('YYYY-MM-DD') : null,
      oilChangeDate: values.oilChangeDate ? values.oilChangeDate.format('YYYY-MM-DD') : null,
      vehiclePurchaseDate: values.vehiclePurchaseDate ? values.vehiclePurchaseDate.format('YYYY-MM-DD') : null,
    };

    axios.put("http://localhost:8080/api/transport/vehicle/detail/udpate", formattedValues, {
      headers: {
        'Content-Type': 'application/json',
        // Authorization: "Bearer " + admin_jwtToken,
      }
    })
    .then(response => {
      const res = response.data;
      setLoading(false);
      
      if (res.success) {
        message.success(res.responseMessage);
        setTimeout(() => {
          navigate(`/admin/vehicle/${vehicleId}/detail`);
        }, 2000);
      } else {
        message.error(res.responseMessage || "Update failed");
      }
    })
    .catch(error => {
      console.error("Error updating vehicle:", error);
      setLoading(false);
      message.error("It seems server is down");
    });
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card className="shadow-lg">
        <Title level={4} style={{ textAlign: 'center', marginBottom: '24px' }}>
          Update Vehicle Details
        </Title>
        
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ id: vehicleId }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="id"
                label={<Text strong>Vehicle ID</Text>}
                rules={[{ required: true, message: 'Vehicle ID is required' }]}
              >
                <InputNumber style={{ width: '100%' }} disabled />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="name"
                label={<Text strong>Vehicle Name</Text>}
                rules={[{ required: true, message: 'Vehicle name is required' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="vehicleNumber"
                label={<Text strong>Vehicle Number</Text>}
                rules={[{ required: true, message: 'Vehicle number is required' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="companyName"
                label={<Text strong>Company Name</Text>}
              >
                <Input />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="passingType"
                label={<Text strong>Driver's License</Text>}
                rules={[{ required: true, message: 'Please select a type' }]}
              >
                <Select placeholder="Select Type">
                  <Option value="8 Ton">8 Ton</Option>
                  <Option value="10 Ton">10 Ton</Option>
                  <Option value="20 Ton">20 Ton</Option>
                </Select>
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="registrationNumber"
                label={<Text strong>Registration Number</Text>}
              >
                <Input />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="insuranceStartDate"
                label={<Text strong>Insurance Start Date</Text>}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="expireInsuranceDate"
                label={<Text strong>Insurance Expiry Date</Text>}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="smokeTestExpireDate"
                label={<Text strong>Vehicle Inspection Expiry Date</Text>}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="permitNumber"
                label={<Text strong>Permit Number</Text>}
              >
                <Input />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="permitExpireDate"
                label={<Text strong>Permit Expiry Date</Text>}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="gareBoxExpireDate"
                label={<Text strong>Gare Box Expiry Date</Text>}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="oilChangeDate"
                label={<Text strong>Oil Change Date</Text>}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="vehiclePurchaseDate"
                label={<Text strong>Vehicle Purchase Date</Text>}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="remark"
                label={<Text strong>Remark</Text>}
              >
                <TextArea rows={2} placeholder="Enter remarks..." />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item style={{ textAlign: 'center', marginTop: '24px' }}>
            <Button type="primary" htmlType="submit" loading={loading}>
              Update Vehicle
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default VehicleUpdateDetail;
