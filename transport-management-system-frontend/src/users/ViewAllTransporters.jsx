import React, { useState, useEffect } from "react";
import axios from "axios";
import { Table, Button, Card, message, Popconfirm, Space } from "antd";
import { DeleteOutlined } from "@ant-design/icons";

const ViewAllTransporters = () => {
  const [allTransporter, setAllTransporter] = useState([]);
  const [loading, setLoading] = useState(false);
  const admin_jwtToken = sessionStorage.getItem("admin-jwtToken");

  useEffect(() => {
    getAllUsers();
  }, []);

  const getAllUsers = async () => {
    setLoading(true);
    try {
      const allUsers = await retrieveAllUser();
      if (allUsers) {
        setAllTransporter(allUsers.users);
      }
    } catch (error) {
      message.error("Failed to load transporters");
    } finally {
      setLoading(false);
    }
  };

  const retrieveAllUser = async () => {
    const response = await axios.get(
      "http://localhost:8080/api/user/fetch/role-wise?role=Transporter",
      {
        headers: {
          // Authorization: "Bearer " + admin_jwtToken,
        },
      }
    );
    console.log(response.data);
    return response.data;
  };

  const deleteTransporter = async (transporterId) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/user/transporter/delete?transporterId=${transporterId}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            // Authorization: "Bearer " + admin_jwtToken,
          },
        }
      );

      const result = await response.json();

      if (result.success) {
        message.success(result.responseMessage);
        // Refresh data instead of reloading page
        getAllUsers();
      } else {
        message.error(result.responseMessage);
      }
    } catch (error) {
      console.error(error);
      message.error("It seems server is down");
    }
  };

  const columns = [
    {
      title: "First Name",
      dataIndex: "firstName",
      key: "firstName",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Last Name",
      dataIndex: "lastName",
      key: "lastName",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Email",
      dataIndex: "emailId",
      key: "emailId",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Phone No",
      dataIndex: "phoneNo",
      key: "phoneNo",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="Delete Transporter"
            description="Are you sure you want to delete this transporter?"
            onConfirm={() => deleteTransporter(record.id)}
            okText="Yes"
            cancelText="No"
            okType="danger"
          >
            <Button
              type="primary"
              danger
              size="small"
              icon={<DeleteOutlined />}
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ margin: "24px 16px" }}>
      <Card
        title={
          <h2 style={{ textAlign: "center", margin: 0, color: "#fff" }}>
            All Transporters
          </h2>
        }
        headStyle={{
          backgroundColor: "#1890ff",
          borderRadius: "8px 8px 0 0",
        }}
        bodyStyle={{
          height: "600px",
          overflow: "auto",
        }}
        style={{
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
          borderRadius: "8px",
        }}
      >
        <Table
          columns={columns}
          dataSource={allTransporter}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} transporters`,
          }}
          scroll={{ y: 400 }}
        />
      </Card>
    </div>
  );
};

export default ViewAllTransporters;
