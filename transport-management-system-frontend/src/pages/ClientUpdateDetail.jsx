import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { 
  Form, Input, Select, Button, Card, Typography, 
  Row, Col, message, Space 
} from "antd";

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const ClientUpdateDetail = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [showGstFields, setShowGstFields] = useState(false);
  const [initialValues, setInitialValues] = useState(null);

  // Fetch client data on load
  useEffect(() => {
    const getClient = async () => {
      const fetchClient = await retrieveClient();
      if (fetchClient) {
        const clientData = fetchClient.clients[0];
        setInitialValues(clientData);
        form.setFieldsValue(clientData);
        // Set showGstFields based on the fetched GST Applicable value
        setShowGstFields(clientData.gstApplicable === "Yes");
      }
    };
    getClient();
  }, [clientId, form]);

  // Fetch client data by ID
  const retrieveClient = async () => {
    const response = await axios.get(
      `http://localhost:8080/api/transport/client/fetch?clientId=${clientId}`
    );
    return response.data;
  };

  // Handle GST Applicable change
  const handleGstChange = (value) => {
    setShowGstFields(value === "Yes");
  };

  // Update client information
  const updateClient = (values) => {
    // Add the ID to the form values
    const clientData = { ...values, id: clientId };

    // API call to update client details
    fetch("http://localhost:8080/api/transport/client/detail/update", {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(clientData),
    })
      .then((result) => result.json())
      .then((res) => {
        if (res.success) {
          message.success(res.responseMessage);
          setTimeout(() => {
            navigate(`/admin/client/${clientId}/detail`);
          }, 2000); // Redirect after success
        } else {
          message.error(res.responseMessage || "Update failed.");
        }
      })
      .catch((error) => {
        console.error(error);
        message.error("Server error, please try again later.");
      });
  };

  if (!initialValues) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '16px' }}>
      <Card
        title={<Title level={4} style={{ margin: 0, textAlign: 'center' }}>Update Client</Title>}
        bordered={true}
        style={{ maxWidth: '1200px', margin: '0 auto' }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={updateClient}
          initialValues={initialValues}
        >
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="name"
                label="Name"
                rules={[{ required: true, message: 'Please enter client name' }]}
              >
                <Input placeholder="Enter client name" />
              </Form.Item>
            </Col>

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
                rules={[{ required: true, message: 'Please select state' }]}
              >
                <Select placeholder="Select state">
                  <Option value="">-- Chọn Tỉnh/Thành Phố --</Option>
                  <Option value="An Giang">An Giang</Option>
                  <Option value="Bà Rịa - Vũng Tàu">Bà Rịa - Vũng Tàu</Option>
                  <Option value="Bắc Giang">Bắc Giang</Option>
                  <Option value="Bắc Kạn">Bắc Kạn</Option>
                  <Option value="Bạc Liêu">Bạc Liêu</Option>
                  <Option value="Bắc Ninh">Bắc Ninh</Option>
                  <Option value="Bến Tre">Bến Tre</Option>
                  <Option value="Bình Định">Bình Định</Option>
                  <Option value="Bình Dương">Bình Dương</Option>
                  <Option value="Bình Phước">Bình Phước</Option>
                  <Option value="Bình Thuận">Bình Thuận</Option>
                  <Option value="Cà Mau">Cà Mau</Option>
                  <Option value="Cần Thơ">Cần Thơ</Option>
                  <Option value="Cao Bằng">Cao Bằng</Option>
                  <Option value="Đà Nẵng">Đà Nẵng</Option>
                  <Option value="Đắk Lắk">Đắk Lắk</Option>
                  <Option value="Đắk Nông">Đắk Nông</Option>
                  <Option value="Điện Biên">Điện Biên</Option>
                  <Option value="Đồng Nai">Đồng Nai</Option>
                  <Option value="Đồng Tháp">Đồng Tháp</Option>
                  <Option value="Gia Lai">Gia Lai</Option>
                  <Option value="Hà Giang">Hà Giang</Option>
                  <Option value="Hà Nam">Hà Nam</Option>
                  <Option value="Hà Nội">Hà Nội</Option>
                  <Option value="Hà Tĩnh">Hà Tĩnh</Option>
                  <Option value="Hải Dương">Hải Dương</Option>
                  <Option value="Hải Phòng">Hải Phòng</Option>
                  <Option value="Hậu Giang">Hậu Giang</Option>
                  <Option value="Hòa Bình">Hòa Bình</Option>
                  <Option value="Hưng Yên">Hưng Yên</Option>
                  <Option value="Khánh Hòa">Khánh Hòa</Option>
                  <Option value="Kiên Giang">Kiên Giang</Option>
                  <Option value="Kon Tum">Kon Tum</Option>
                  <Option value="Lai Châu">Lai Châu</Option>
                  <Option value="Lâm Đồng">Lâm Đồng</Option>
                  <Option value="Lạng Sơn">Lạng Sơn</Option>
                  <Option value="Lào Cai">Lào Cai</Option>
                  <Option value="Long An">Long An</Option>
                  <Option value="Nam Định">Nam Định</Option>
                  <Option value="Nghệ An">Nghệ An</Option>
                  <Option value="Ninh Bình">Ninh Bình</Option>
                  <Option value="Ninh Thuận">Ninh Thuận</Option>
                  <Option value="Phú Thọ">Phú Thọ</Option>
                  <Option value="Phú Yên">Phú Yên</Option>
                  <Option value="Quảng Bình">Quảng Bình</Option>
                  <Option value="Quảng Nam">Quảng Nam</Option>
                  <Option value="Quảng Ngãi">Quảng Ngãi</Option>
                  <Option value="Quảng Ninh">Quảng Ninh</Option>
                  <Option value="Quảng Trị">Quảng Trị</Option>
                  <Option value="Sóc Trăng">Sóc Trăng</Option>
                  <Option value="Sơn La">Sơn La</Option>
                  <Option value="Tây Ninh">Tây Ninh</Option>
                  <Option value="Thái Bình">Thái Bình</Option>
                  <Option value="Thái Nguyên">Thái Nguyên</Option>
                  <Option value="Thanh Hóa">Thanh Hóa</Option>
                  <Option value="Thừa Thiên Huế">Thừa Thiên Huế</Option>
                  <Option value="Tiền Giang">Tiền Giang</Option>
                  <Option value="TP Hồ Chí Minh">TP Hồ Chí Minh</Option>
                  <Option value="Trà Vinh">Trà Vinh</Option>
                  <Option value="Tuyên Quang">Tuyên Quang</Option>
                  <Option value="Vĩnh Long">Vĩnh Long</Option>
                  <Option value="Vĩnh Phúc">Vĩnh Phúc</Option>
                  <Option value="Yên Bái">Yên Bái</Option>
                  <Option value="Phú Quốc">Phú Quốc</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="contactNumber"
                label="Contact Number"
                rules={[{ required: true, message: 'Please enter contact number' }]}
              >
                <Input placeholder="Enter contact number" />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="contactName"
                label="Contact Name"
                rules={[{ required: true, message: 'Please enter contact name' }]}
              >
                <Input placeholder="Enter contact name" />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="gstApplicable"
                label="GST Applicable"
                rules={[{ required: true, message: 'Please select GST applicability' }]}
              >
                <Select 
                  placeholder="Select GST Applicable"
                  onChange={handleGstChange}
                >
                  <Option value="">-- Select --</Option>
                  <Option value="Yes">Yes</Option>
                  <Option value="No">No</Option>
                </Select>
              </Form.Item>
            </Col>

            {showGstFields && (
              <>
                <Col span={8}>
                  <Form.Item
                    name="gstNumber"
                    label="GST Number"
                    rules={[{ required: true, message: 'Please enter GST number' }]}
                  >
                    <Input placeholder="Enter GST number" />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item
                    name="cgstRate"
                    label="CGST Rate"
                    rules={[{ required: true, message: 'Please enter CGST rate' }]}
                  >
                    <Input placeholder="Enter CGST rate" />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item
                    name="sgstRate"
                    label="SGST Rate"
                    rules={[{ required: true, message: 'Please enter SGST rate' }]}
                  >
                    <Input placeholder="Enter SGST rate" />
                  </Form.Item>
                </Col>
              </>
            )}

            <Col span={24}>
              <Form.Item
                name="comments"
                label="Comments"
              >
                <TextArea rows={4} placeholder="Enter comments" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ textAlign: 'center', marginTop: '20px' }}>
            <Button type="primary" htmlType="submit" size="large">
              Update Client
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ClientUpdateDetail;
