import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Button,
  Modal,
  Form,
  Input,
  Select,
  message,
  Card,
  Typography,
  Row,
  Col,
  Divider,
  List
} from "antd";
import { EyeOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;
const { TextArea } = Input;

const ClientDetail = () => {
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
    QuangNgai: ["Quang Ngai City", "Duc Pho", "Son Tinh", "Binh Son", "Mo Duc"],
    BinhDinh: ["Quy Nhon", "An Nhon", "Tuy Phuoc", "Phu Cat", "Hoai Nhon"],
    KhanhHoa: ["Nha Trang", "Cam Ranh", "Ninh Hoa", "Van Ninh", "Dien Khanh"],
    LamDong: ["Da Lat", "Bao Loc", "Duc Trong", "Di Linh", "Don Duong"],
    DakLak: ["Buon Ma Thuot", "Buon Don", "Ea Kar", "Krong Bong", "Krong Nang"],
    DakNong: ["Gia Nghia", "Dak Mil", "Dak Song", "Cu Jut", "Krong No"],
    GiaLai: ["Pleiku", "An Khe", "Ayun Pa", "Chu Se", "Dak Doa"],
    KonTum: ["Kon Tum City", "Dak Ha", "Ngoc Hoi", "Sa Thay", "Dak To"],
    NinhThuan: ["Phan Rang-Thap Cham", "Ninh Hai", "Ninh Phuoc", "Thuan Nam", "Thuan Bac"],
    BinhThuan: ["Phan Thiet", "La Gi", "Ham Tan", "Bac Binh", "Tuy Phong"],
    DongNai: ["Bien Hoa", "Long Khanh", "Trang Bom", "Vinh Cuu", "Nhon Trach"],
    BinhDuong: ["Thu Dau Mot", "Di An", "Tan Uyen", "Ben Cat", "Phu Giao"],
    BaRiaVungTau: ["Vung Tau", "Ba Ria", "Phu My", "Long Dien", "Xuyen Moc"],
    AnGiang: ["Long Xuyen", "Chau Doc", "Tan Chau", "Thoai Son", "Chau Phu"],
    KienGiang: ["Rach Gia", "Ha Tien", "Phu Quoc", "Kien Luong", "Giong Rieng"],
    DongThap: ["Cao Lanh", "Sa Dec", "Hong Ngu", "Lai Vung", "Lap Vo"],
    LongAn: ["Tan An", "Duc Hoa", "Ben Luc", "Can Giuoc", "Can Duoc"],
    TienGiang: ["My Tho", "Cai Lay", "Go Cong", "Cai Be", "Cho Gao"],
    BenTre: ["Ben Tre City", "Mo Cay", "Ba Tri", "Giong Trom", "Binh Dai"],
    VinhLong: ["Vinh Long City", "Binh Minh", "Tam Binh", "Mang Thit", "Tra On"],
    TraVinh: ["Tra Vinh City", "Cang Long", "Cau Ke", "Cau Ngang", "Duyen Hai"],
    SocTrang: ["Soc Trang City", "Nga Nam", "Vinh Chau", "My Xuyen", "Tran De"],
    BacLieu: ["Bac Lieu City", "Hong Dan", "Phuoc Long", "Vinh Loi", "Dong Hai"],
    CaMau: ["Ca Mau City", "Nam Can", "Dam Doi", "Ngoc Hien", "Thoi Binh"],
    BacGiang: ["Bac Giang City", "Lang Giang", "Viet Yen", "Tan Yen", "Hiep Hoa"],
    BacKan: ["Bac Kan City", "Ba Be", "Ngan Son", "Cho Don", "Cho Moi"],
    CaoBang: ["Cao Bang City", "Trung Khanh", "Ha Quang", "Quang Hoa", "Bao Lac"],
    LangSon: ["Lang Son City", "Cao Loc", "Loc Binh", "Huu Lung", "Chi Lang"],
    HaGiang: ["Ha Giang City", "Dong Van", "Meo Vac", "Quan Ba", "Yen Minh"],
    TuyenQuang: ["Tuyen Quang City", "Ham Yen", "Chiem Hoa", "Son Duong", "Na Hang"],
    LaoCai: ["Lao Cai City", "Sa Pa", "Bat Xat", "Bao Thang", "Bao Yen"],
    YenBai: ["Yen Bai City", "Nghia Lo", "Van Chan", "Luc Yen", "Tran Yen"],
    PhuTho: ["Viet Tri", "Phu Tho Town", "Lam Thao", "Thanh Son", "Doan Hung"],
    ThaiNguyen: ["Thai Nguyen City", "Song Cong", "Pho Yen", "Dai Tu", "Phu Luong"],
    HoaBinh: ["Hoa Binh City", "Mai Chau", "Lac Son", "Tan Lac", "Kim Boi"],
    SonLa: ["Son La City", "Moc Chau", "Mai Son", "Thuan Chau", "Quynh Nhai"],
    DienBien: ["Dien Bien Phu", "Muong Lay", "Muong Cha", "Tuan Giao", "Dien Bien Dong"],
    LaiChau: ["Lai Chau City", "Tam Duong", "Phong Tho", "Than Uyen", "Muong Te"],
    QuangBinh: ["Dong Hoi", "Ba Don", "Quang Trach", "Bo Trach", "Le Thuy"],
    QuangTri: ["Dong Ha", "Quang Tri Town", "Gio Linh", "Hai Lang", "Vinh Linh"],
    HaTinh: ["Ha Tinh City", "Hong Linh", "Ky Anh", "Cam Xuyen", "Thach Ha"],
    NinhBinh: ["Ninh Binh City", "Tam Diep", "Gia Vien", "Hoa Lu", "Kim Son"],
    NamDinh: ["Nam Dinh City", "My Loc", "Hai Hau", "Xuan Truong", "Giao Thuy"],
    ThaiBinh: ["Thai Binh City", "Dong Hung", "Hung Ha", "Kien Xuong", "Tien Hai"],
    HaNam: ["Phu Ly", "Duy Tien", "Kim Bang", "Thanh Liem", "Ly Nhan"],
    HungYen: ["Hung Yen City", "Van Lam", "My Hao", "Van Giang", "Khoai Chau"],
    VinhPhuc: ["Vinh Yen", "Phuc Yen", "Tam Dao", "Yen Lac", "Lap Thach"],
    HaiDuong: ["Hai Duong City", "Chi Linh", "Cam Giang", "Nam Sach", "Thanh Mien"],
  };

  const states = Object.keys(statesCities);
  const [cities, setCities] = useState([]);
  const { clientId } = useParams();
  const [client, setClient] = useState({ branches: [] });
  const [showModal, setShowModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // Fetch client data on component mount
  useEffect(() => {
    const getClient = async () => {
      const fetchClient = await retrieveClient();
      if (fetchClient) {
        setClient(fetchClient.clients[0]);
      }
    };
    getClient();
  }, [clientId]);

  // Function to retrieve client data from the API
  const retrieveClient = async () => {
    const response = await axios.get(
      `http://localhost:8080/api/transport/client/fetch?clientId=${clientId}`
    );
    return response.data;
  };

  // If client data is not loaded yet, show a loading message
  if (!client) return <p>Loading...</p>;

  // Function to navigate to the update client document page
  const updateClientDocument = () => {
    navigate("/admin/client/document/update", { state: client });
  };

  // Function to navigate to the update client details page
  const updateClientDetails = () => {
    navigate(`/admin/client/${clientId}/update/detail`, { state: client });
  };

  const formatDateFromEpoch = (epochTime) => {
    const date = new Date(Number(epochTime));
    return date.toLocaleString();
  };

  const handleBranchFormSubmit = (values) => {
    const branchData = {
      ...values,
      clientId: clientId
    };

    fetch("http://localhost:8080/api/transport/client/branch/add", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(branchData),
    })
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            message.success(res.responseMessage);
            setShowBranchModal(false);
            form.resetFields();
            setTimeout(() => {
              window.location.reload(true);
            }, 1000);
          } else {
            message.error(res.responseMessage);
          }
        });
      })
      .catch((error) => {
        console.error(error);
        message.error("It seems server is down");
        setTimeout(() => {
          window.location.reload(true);
        }, 1000);
      });
  };

  const handleStateChange = (value) => {
    setCities(statesCities[value] || []);
    form.setFieldsValue({ city: undefined });
  };

  return (
    <div style={{ padding: "16px" }}>
      <Card
        title={<Title level={2}>Client Details</Title>}
        style={{ marginBottom: 24 }}
      >
        <Row gutter={[24, 24]}>
          <Col xs={24} md={12}>
            <Title level={5} type="secondary">Basic Information</Title>
            <p><Text strong>Name:</Text> {client.name}</p>
            <p><Text strong>Added Date:</Text> {formatDateFromEpoch(client.addedDateTime)}</p>
            <p><Text strong>Contact Number:</Text> {client.contactNumber}</p>
            <p><Text strong>Contact Name:</Text> {client.contactName}</p>
            <p><Text strong>Pin Code:</Text> {client.pinCode}</p>
          </Col>

          <Col xs={24} md={12}>
            <Title level={5} type="secondary">GST Information</Title>
            <p><Text strong>GST Applicable:</Text> {client.gstApplicable}</p>
            <p><Text strong>GST Number:</Text> {client.gstNumber || "N/A"}</p>
            <p><Text strong>CGST Rate:</Text> {client.cgstRate}%</p>
            <p><Text strong>SGST Rate:</Text> {client.sgstRate}%</p>
            <p><Text strong>State:</Text> {client.state}</p>
          </Col>
        </Row>

        <Row gutter={[24, 24]}>
          <Col xs={24} md={12}>
            <Title level={5} type="secondary">Additional Details</Title>
            <p><Text strong>Status:</Text> {client.status}</p>
            <p><Text strong>Comments:</Text> {client.comments || "No Comments"}</p>
          </Col>

          <Col xs={24} md={12}>
            <Title level={5} type="secondary">Documents</Title>
            <div>
              <Text strong>Uploaded Documents:</Text>
              <Button
                type="primary"
                icon={<EyeOutlined />}
                onClick={() => setShowModal(true)}
                style={{ marginLeft: 8 }}
              >
                View Document
              </Button>
            </div>
          </Col>
        </Row>

        <Divider />

        <Title level={5} type="secondary">Branches</Title>
        {client.branches.length > 0 ? (
          <List
            bordered
            dataSource={client.branches}
            renderItem={(branch, index) => (
              <List.Item>
                <Row style={{ width: '100%' }}>
                  <Col span={6} style={{ textAlign: 'center' }}>
                    <Text strong>Branch {index + 1}</Text>
                  </Col>
                  <Col span={6} style={{ textAlign: 'center' }}>
                    <Text strong>City:</Text> {branch.city}
                  </Col>
                  <Col span={6} style={{ textAlign: 'center' }}>
                    <Text strong>State:</Text> {branch.state}
                  </Col>
                  <Col span={6} style={{ textAlign: 'center' }}>
                    <Text strong>Address:</Text> {branch.fullAddress}
                  </Col>
                </Row>
              </List.Item>
            )}
            locale={{ emptyText: "No branches available for this client." }}
          />
        ) : (
          <p>No branches available for this client.</p>
        )}

        <Divider />

        <div style={{ textAlign: 'center' }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setShowBranchModal(true)}
            style={{ marginRight: 8 }}
          >
            Add Branch
          </Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={updateClientDetails}
            style={{ marginRight: 8 }}
          >
            Update Client Detail
          </Button>
          <Button
            icon={<EyeOutlined />}
            onClick={updateClientDocument}
          >
            Update Client Document
          </Button>
        </div>
      </Card>

      {/* Modal to show client documents */}
      <Modal
        title="Document"
        open={showModal}
        onCancel={() => setShowModal(false)}
        width="90%"
        style={{ top: 20 }}
        footer={[
          <Button key="close" onClick={() => setShowModal(false)}>
            Close
          </Button>
        ]}
      >
        <iframe
          src={`http://localhost:8080/api/user/document/${client.uploadDocuments}/view`}
          width="100%"
          height="600px"
          style={{ border: "none" }}
          title="Document Preview"
        ></iframe>
      </Modal>

      {/* Modal to add branch */}
      <Modal
        title="Add Client Branch"
        open={showBranchModal}
        onCancel={() => setShowBranchModal(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleBranchFormSubmit}
        >
          <Form.Item
            name="state"
            label="State"
            rules={[{ required: true, message: 'Please select a state' }]}
          >
            <Select
              placeholder="Select State"
              onChange={handleStateChange}
            >
              {states.map(state => (
                <Select.Option key={state} value={state}>{state}</Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="city"
            label="City"
            rules={[{ required: true, message: 'Please select a city' }]}
          >
            <Select
              placeholder="Select City"
              disabled={!form.getFieldValue('state')}
            >
              {cities.map(city => (
                <Select.Option key={city} value={city}>{city}</Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="fullAddress"
            label="Full Address"
            rules={[{ required: true, message: 'Please enter full address' }]}
          >
            <TextArea rows={3} />
          </Form.Item>

          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Button
              style={{ marginRight: 8 }}
              onClick={() => setShowBranchModal(false)}
            >
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Add Branch
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ClientDetail;
