import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { message, Table, Input, Button, Space, Popconfirm, Card, Typography } from "antd";
import { SearchOutlined, DeleteOutlined, EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;

const ViewAllClients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [clientName, setClientName] = useState("");
  const [tempClientName, setTempClientName] = useState("");

  const navigate = useNavigate();

  // Memoize navigation function để tránh re-render không cần thiết
  const viewClientDetails = useCallback((clientId) => {
    // Validate clientId trước khi navigate
    if (!clientId || clientId === undefined || clientId === null) {
      message.error("Invalid client ID");
      return;
    }
    
    try {
      console.log("Navigating to client:", clientId); // Debug log
      navigate(`/admin/client/${clientId}/detail`);
    } catch (error) {
      console.error("Navigation error:", error);
      message.error("Failed to navigate to client details");
    }
  }, [navigate]);

  const retrieveAllClients = useCallback(async () => {
    try {
      const response = await axios.get(
        "http://localhost:8080/api/transport/client/fetch/all",
        {
          headers: {
            //   Authorization: "Bearer " + admin_jwtToken,
          },
          timeout: 10000, // Thêm timeout
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error in retrieveAllClients:", error);
      throw error;
    }
  }, []);

  const retrieveAllClientsByName = useCallback(async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/transport/client/fetch/name-wise?clientName=${encodeURIComponent(clientName)}`,
        {
          headers: {
            //   Authorization: "Bearer " + admin_jwtToken,
          },
          timeout: 10000, // Thêm timeout
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error in retrieveAllClientsByName:", error);
      throw error;
    }
  }, [clientName]);

  useEffect(() => {
    const getAllClients = async () => {
      setLoading(true);
      try {
        let clientResponse;
        if (clientName !== "") {
          clientResponse = await retrieveAllClientsByName();
        } else {
          clientResponse = await retrieveAllClients();
        }

        if (clientResponse && clientResponse.clients) {
          // Validate data structure
          const validClients = clientResponse.clients.filter(client => 
            client && client.id !== undefined && client.id !== null
          );
          setClients(validClients);
        } else {
          setClients([]);
          message.warning("No clients data received");
        }
      } catch (error) {
        console.error("Error fetching clients:", error);
        message.error("Failed to fetch clients");
        setClients([]); // Reset to empty array on error
      } finally {
        setLoading(false);
      }
    };

    getAllClients();
  }, [clientName, retrieveAllClients, retrieveAllClientsByName]);

  const deleteClient = async (clientId) => {
    if (!clientId) {
      message.error("Invalid client ID");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/transport/client/delete?clientId=${clientId}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            //    Authorization: "Bearer " + admin_jwtToken,
          },
        }
      );

      const result = await response.json();
      
      if (result.success) {
        message.success(result.responseMessage || "Client deleted successfully");
        // Refresh data instead of page reload
        setClientName(""); // Reset search to refresh all clients
      } else {
        message.error(result.responseMessage || "Failed to delete client");
      }
    } catch (error) {
      console.error("Delete error:", error);
      message.error("Server error occurred while deleting client");
    }
  };

  const searchClientByName = () => {
    setClientName(tempClientName.trim());
    setTempClientName("");
  };

  const resetSearch = () => {
    setClientName("");
    setTempClientName("");
  };

  // Define columns for Ant Design Table
  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text) => <strong>{text || "N/A"}</strong>,
    },
    {
      title: "State",
      dataIndex: "state",
      key: "state",
      render: (text) => text || "N/A",
    },
    {
      title: "Contact Number",
      dataIndex: "contactNumber",
      key: "contactNumber",
      render: (text) => text || "N/A",
    },
    {
      title: "Contact Name",
      dataIndex: "contactName",
      key: "contactName",
      render: (text) => text || "N/A",
    },
    {
      title: "GST Applicable",
      dataIndex: "gstApplicable",
      key: "gstApplicable",
      render: (text) => text || "N/A",
    },
    {
      title: "GST Number",
      dataIndex: "gstNumber",
      key: "gstNumber",
      render: (text) => text || "N/A",
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log("View button clicked for client:", record.id); // Debug log
              viewClientDetails(record.id);
            }}
            size="small"
            disabled={!record.id} // Disable if no valid ID
          >
            View
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this client?"
            onConfirm={(e) => {
              e?.preventDefault();
              e?.stopPropagation();
              deleteClient(record.id);
            }}
            okText="Yes"
            cancelText="No"
            disabled={!record.id}
          >
            <Button
              type="primary"
              danger
              icon={<DeleteOutlined />}
              size="small"
              disabled={!record.id}
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "16px" }}>
      <Card
        title={<Title level={3} style={{ margin: 0 }}>All Clients</Title>}
        style={{ boxShadow: "0 4px 8px rgba(0,0,0,0.2)" }}
      >
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "center", gap: 8 }}>
          <Space>
            <Input
              placeholder="Enter Client Name..."
              value={tempClientName}
              onChange={(e) => setTempClientName(e.target.value)}
              style={{ width: 300 }}
              onPressEnter={searchClientByName}
              prefix={<SearchOutlined />}
            />
            <Button type="primary" onClick={searchClientByName} loading={loading}>
              Search
            </Button>
            <Button onClick={resetSearch} icon={<ReloadOutlined />}>
              Reset
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={clients.map(client => ({ 
            ...client, 
            key: client.id || Math.random() // Fallback key if id is missing
          }))}
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total) => `Total ${total} clients`
          }}
          scroll={{ y: 500 }}
          bordered
          locale={{
            emptyText: loading ? "Loading..." : "No clients found"
          }}
        />
      </Card>
    </div>
  );
};

export default ViewAllClients;
