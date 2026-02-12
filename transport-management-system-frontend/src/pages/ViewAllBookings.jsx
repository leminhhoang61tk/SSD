import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Table,
  Input,
  Button,
  Select,
  Space,
  Typography,
  Row,
  Col,
  Form,
  Tag,
  message,
} from "antd";
import { SearchOutlined, EyeOutlined } from "@ant-design/icons";

const { Title } = Typography;
const { Option } = Select;

const ViewAllBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [clients, setClients] = useState([]); // Chỉ admin mới dùng
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const [form] = Form.useForm();
  const [clientForm] = Form.useForm();

  const navigate = useNavigate();

  // 1. Hook này chạy 1 lần để xác định người dùng và vai trò
  useEffect(() => {
    const admin = JSON.parse(sessionStorage.getItem("active-admin"));
    const user = JSON.parse(sessionStorage.getItem("active-user"));

    const activeUser = admin || user;

    if (activeUser) {
      setCurrentUser(activeUser);
      // Nếu là admin thì mới fetch danh sách clients để dùng cho bộ lọc
      if (activeUser.role === "Admin") {
        fetchAllClients();
      }
    } else {
      message.error("Please login to view bookings.");
      navigate("/login");
    }
  }, [navigate]);

  // 2. Hook này sẽ chạy khi currentUser được xác định, để tải dữ liệu booking lần đầu
  useEffect(() => {
    if (currentUser) {
      fetchBookings(); // Tải danh sách booking mặc định cho user/admin
    }
  }, [currentUser]);

  // Hàm để lấy danh sách client cho admin
  const fetchAllClients = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8080/api/transport/client/fetch/all"
      );
      if (response.data?.clients) {
        setClients(response.data.clients);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  // 3. Hàm fetchBookings linh hoạt, xử lý cho cả admin và user
  const fetchBookings = async (params = {}) => {
    if (!currentUser) return;

    setLoading(true);
    const { invoiceNo, fromClientId, toClientId } = params;
    // const token = sessionStorage.getItem(`${currentUser.role}-jwtToken`);

    try {
      let response;
      let url = "";
      // const headers = { Authorization: "Bearer " + token };

      // LOGIC CHO ADMIN
      if (currentUser.role === "Admin") {
        if (invoiceNo) {
          url = `http://localhost:8080/api/transport/client/booking/fetch/invoice-wise?invoiceNo=${invoiceNo}`;
        } else if (fromClientId && toClientId) {
          url = `http://localhost:8080/api/transport/client/booking/fetch/client-wise?fromClientId=${fromClientId}&toClientId=${toClientId}`;
        } else {
          url = "http://localhost:8080/api/transport/client/booking/fetch/all";
        }
      }
      // LOGIC CHO USER
      else {
        if (invoiceNo) {
          // User tìm kiếm booking của chính mình theo invoice
          // Backend cần đảm bảo endpoint này chỉ trả về booking của user đã xác thực
          url = `http://localhost:8080/api/transport/client/booking/fetch/invoice-wise?invoiceNo=${invoiceNo}`;
        } else {
          // Lấy tất cả booking của user theo ID
          url = `http://localhost:8080/api/transport/client/booking/fetch/by-user/${currentUser.id}`;
        }
      }

      response = await axios.get(url);

      if (response.data) {
        setBookings(response.data.bookings || []);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      message.error("Failed to fetch bookings.");
      setBookings([]); // Xóa dữ liệu cũ nếu có lỗi
    } finally {
      setLoading(false);
    }
  };

  // Các hàm xử lý sự kiện
  const handleInvoiceSearch = (values) => {
    fetchBookings({ invoiceNo: values.invoiceNo });
    clientForm.resetFields();
  };

  const handleClientSearch = (values) => {
    fetchBookings({
      fromClientId: values.fromClientId,
      toClientId: values.toClientId,
    });
    form.resetFields();
  };

  const resetSearch = () => {
    form.resetFields();
    clientForm.resetFields();
    fetchBookings(); // Tải lại danh sách mặc định
  };

  const formatDateFromEpoch = (epochTime) => {
    if (!epochTime) return "-";
    const date = new Date(Number(epochTime));
    return date.toLocaleString();
  };

  const viewBookingDetails = (bookingId) => {
    navigate(`/admin/client/booking/${bookingId}/detail`);
  };

  // Cấu hình các cột cho bảng
  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text) => <strong>{text}</strong>,
    },
    { title: "Starting Odometer", dataIndex: "startKm", key: "startKm" },
    { title: "Ending Odometer", dataIndex: "closeKm", key: "closeKm" },
    {
      title: "Start Date",
      dataIndex: "startDateTime",
      key: "startDateTime",
      render: (text) => formatDateFromEpoch(text),
    },
    {
      title: "Delivered Date",
      dataIndex: "deliveredDateTime",
      key: "deliveredDateTime",
      render: (text) => formatDateFromEpoch(text),
    },
    {
      title: "Delivery Status",
      dataIndex: "deliveryStatus",
      key: "deliveryStatus",
      render: (status) => (
        <Tag color={status === "Delivered" ? "green" : "orange"}>{status}</Tag>
      ),
    },
    {
      title: "Payment Status",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      render: (status) => (
        <Tag color={status === "Paid" ? "green" : "red"}>{status}</Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      fixed: "right",
      width: 100,
      render: (_, record) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          size="small"
          onClick={() => viewBookingDetails(record.id)}
        >
          View
        </Button>
      ),
    },
  ];

  // Tiêu đề trang sẽ tự thay đổi theo vai trò
  const pageTitle =
    currentUser?.role === "Admin" ? "All Bookings" : "My Bookings";

  return (
    <div style={{ padding: "16px" }}>
      <Card
        title={
          <Title level={3} style={{ margin: 0, textAlign: "center" }}>
            {pageTitle}
          </Title>
        }
        style={{ width: "100%", minHeight: "45rem" }}
        className="shadow-lg"
      >
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          <Row gutter={[16, 16]} justify="center" align="middle">
            <Col xs={24} md={12} lg={currentUser?.role === "admin" ? 10 : 20}>
              <Form
                form={form}
                layout="inline"
                onFinish={handleInvoiceSearch}
                style={{ display: "flex", justifyContent: "center" }}
              >
                <Form.Item
                  name="invoiceNo"
                  style={{ flex: 1 }}
                  rules={[
                    { required: true, message: "Please enter invoice number" },
                  ]}
                >
                  <Input
                    placeholder="Enter Invoice No to Search..."
                    prefix={<SearchOutlined />}
                  />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit">
                    Search
                  </Button>
                </Form.Item>
              </Form>
            </Col>

            {/* Bộ lọc theo client chỉ hiển thị cho admin */}
            {currentUser?.role === "admin" && (
              <Col xs={24} md={12} lg={14}>
                <Form
                  form={clientForm}
                  layout="inline"
                  onFinish={handleClientSearch}
                  style={{ display: "flex", justifyContent: "center" }}
                >
                  <Form.Item
                    name="fromClientId"
                    style={{ flex: 1 }}
                    rules={[
                      { required: true, message: "Please select from client" },
                    ]}
                  >
                    <Select placeholder="Select From Client">
                      <Option value="0">All From Clients</Option>
                      {clients.map((client) => (
                        <Option key={client.id} value={client.id}>
                          {client.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item
                    name="toClientId"
                    style={{ flex: 1 }}
                    rules={[
                      { required: true, message: "Please select to client" },
                    ]}
                  >
                    <Select placeholder="Select To Client">
                      <Option value="0">All To Clients</Option>
                      {clients.map((client) => (
                        <Option key={client.id} value={client.id}>
                          {client.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit">
                      Search
                    </Button>
                  </Form.Item>
                </Form>
              </Col>
            )}
          </Row>

          <div style={{ textAlign: "center" }}>
            <Button onClick={resetSearch}>
              Reset Search / View All My Bookings
            </Button>
          </div>

          <Table
            columns={columns}
            dataSource={bookings.map((booking) => ({
              ...booking,
              key: booking.id,
            }))}
            loading={loading}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            scroll={{ x: "max-content" }}
            bordered
          />
        </Space>
      </Card>
    </div>
  );
};

export default ViewAllBookings;
