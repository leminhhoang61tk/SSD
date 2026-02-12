import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Table,
  Button,
  Card,
  message,
  Popconfirm,
  Space,
  Tag,
  Modal,
  Form,
  Input,
} from "antd";
// Thêm các icon mới
import {
  DeleteOutlined,
  EditOutlined,
  CheckCircleOutlined,
  StopOutlined,
} from "@ant-design/icons";

const UserManagement = () => {
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form] = Form.useForm();

  const loggedInUser = JSON.parse(sessionStorage.getItem("active-admin"));

  useEffect(() => {
    fetchAllUsers();
  }, []);

  const fetchAllUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:8080/api/user/all");
      if (response.data?.users) {
        setAllUsers(response.data.users);
      }
    } catch (error) {
      message.error("Failed to load user list.");
    } finally {
      setLoading(false);
    }
  };

  // CẢI TIẾN: Hàm này giờ xử lý cả Activate và Deactivate
  const toggleUserStatus = async (userToToggle) => {
    const isActivating = userToToggle.status !== "Active";
    const actionText = isActivating ? "activate" : "deactivate";

    // Chọn đúng API và phương thức HTTP
    const url = isActivating
      ? `http://localhost:8080/api/user/activate/${userToToggle.id}`
      : `http://localhost:8080/api/user/delete/${userToToggle.id}`;

    const httpMethod = isActivating ? "put" : "delete";

    try {
      const response = await axios[httpMethod](url);

      if (response.data.success) {
        message.success(`User ${actionText}d successfully!`);
        fetchAllUsers(); // Tải lại danh sách
      } else {
        message.error(response.data.responseMessage);
      }
    } catch (error) {
      message.error(`An error occurred during the ${actionText} process.`);
    }
  };

  const showEditModal = (user) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setIsEditModalOpen(true);
  };

  const handleEditUser = async () => {
    try {
      const values = await form.validateFields();
      const payload = { userId: editingUser.id, ...values };
      const response = await axios.put(
        "http://localhost:8080/api/user/update-profile",
        payload
      );

      if (response.data.success) {
        message.success("User updated successfully!");
        setIsEditModalOpen(false);
        fetchAllUsers();
      } else {
        message.error(response.data.responseMessage);
      }
    } catch (error) {
      message.error("Failed to update user.");
    }
  };

  const handleCancelEdit = () => {
    setIsEditModalOpen(false);
    setEditingUser(null);
  };

  const columns = [
    {
      title: "Full Name",
      key: "fullName",
      render: (_, record) => (
        <strong>{`${record.firstName || ""} ${record.lastName || ""}`}</strong>
      ),
    },
    {
      title: "Email",
      dataIndex: "emailId",
      key: "emailId",
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role) => {
        const colors = {
          Admin: "volcano",
          Transporter: "green",
          Employee: "gold",
          User: "geekblue",
        };
        return (
          <Tag color={colors[role] || "default"}>{role?.toUpperCase()}</Tag>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "Active" ? "success" : "error"}>{status}</Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => {
        if (loggedInUser?.id === record.id || record.role === "Admin") {
          return null;
        }

        if (loggedInUser?.role !== "Admin") {
          return null;
        }

        // CẢI TIẾN: Nút bấm sẽ thay đổi tùy theo trạng thái
        const isDeactivated = record.status !== "Active";

        return (
          <Space>
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => showEditModal(record)}
            >
              Edit
            </Button>

            <Popconfirm
              title={`${isDeactivated ? "Activate" : "Deactivate"} this user?`}
              onConfirm={() => toggleUserStatus(record)}
              okText="Yes"
              cancelText="No"
              okType={isDeactivated ? "primary" : "danger"}
            >
              <Button
                size="small"
                icon={
                  isDeactivated ? <CheckCircleOutlined /> : <StopOutlined />
                }
                danger={!isDeactivated}
              >
                {isDeactivated ? "Activate" : "Deactivate"}
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <>
      <div style={{ margin: "24px 16px" }}>
        <Card
          title={
            <h2 style={{ margin: 0, textAlign: "center" }}>User Management</h2>
          }
        >
          <Table
            columns={columns}
            dataSource={allUsers}
            loading={loading}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </Card>
      </div>

      <Modal
        title="Edit User"
        open={isEditModalOpen}
        onOk={handleEditUser}
        onCancel={handleCancelEdit}
        okText="Save Changes"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="firstName"
            label="First Name"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="lastName"
            label="Last Name"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="phoneNo" label="Phone Number">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default UserManagement;
