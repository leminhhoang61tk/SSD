import React, { useState, useEffect } from "react";
import axios from "axios";
import { Table, Input, Button, Space, Popconfirm, message, Card, Typography } from "antd";
import { SearchOutlined, DeleteOutlined, EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;

const ViewAllVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [searchValue, setSearchValue] = useState("");
  
  const admin_jwtToken = sessionStorage.getItem("admin-jwtToken");
  const navigate = useNavigate();

  useEffect(() => {
    const getAllVehicles = async () => {
      if (vehicleNumber === "") {
        const vehicleResponse = await retrieveAllVehicles();
        if (vehicleResponse) {
          setVehicles(vehicleResponse.vehicles);
        }
      } else {
        const vehicleResponse = await retrieveAllVehiclesByNumber();
        if (vehicleResponse) {
          setVehicles(vehicleResponse.vehicles);
        }
      }
    };

    getAllVehicles();
  }, [vehicleNumber]);

  const retrieveAllVehicles = async () => {
    const response = await axios.get(
      "http://localhost:8080/api/transport/vehicle/fetch/all",
      {
        headers: {
          // Authorization: "Bearer " + admin_jwtToken,
        },
      }
    );
    return response.data;
  };

  const retrieveAllVehiclesByNumber = async () => {
    const response = await axios.get(
      `http://localhost:8080/api/transport/vehicle/fetch/vehicle-no-wise?vehicleNo=${vehicleNumber}`,
      {
        headers: {
          // Authorization: "Bearer " + admin_jwtToken,
        },
      }
    );
    return response.data;
  };

  const formatDateFromEpoch = (epochTime) => {
    const date = new Date(Number(epochTime));
    return date.toLocaleString();
  };

  const deleteVehicle = (vehicleId) => {
    fetch(
      `http://localhost:8080/api/transport/vehicle/delete?vehicleId=${vehicleId}`,
      {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          // Authorization: "Bearer " + admin_jwtToken,
        },
      }
    )
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            message.success(res.responseMessage);
            setTimeout(() => {
              window.location.reload(true);
            }, 1000);
          } else if (!res.success) {
            message.error(res.responseMessage);
            setTimeout(() => {
              window.location.reload(true);
            }, 1000);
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

  const viewVehicleDetails = (vehicleId) => {
    navigate(`/admin/vehicle/${vehicleId}/detail`);
  };

  const handleSearch = () => {
    setVehicleNumber(searchValue);
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: 'Vehicle No.',
      dataIndex: 'vehicleNumber',
      key: 'vehicleNumber',
    },
    {
      title: 'Company Name',
      dataIndex: 'companyName',
      key: 'companyName',
    },
    {
      title: 'Registration No.',
      dataIndex: 'registrationNumber',
      key: 'registrationNumber',
    },
    {
      title: "Driver's License",
      dataIndex: 'passingType',
      key: 'passingType',
    },
    {
      title: 'Insurance Expiry Dt.',
      dataIndex: 'expireInsuranceDate',
      key: 'expireInsuranceDate',
    },
    {
      title: 'Permit No.',
      dataIndex: 'permitNumber',
      key: 'permitNumber',
    },
    {
      title: 'Permit Expiry Dt.',
      dataIndex: 'permitExpireDate',
      key: 'permitExpireDate',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button 
            type="primary" 
            icon={<EyeOutlined />} 
            onClick={() => viewVehicleDetails(record.id)}
            size="small"
          >
            View
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this vehicle?"
            onConfirm={() => deleteVehicle(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="primary" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ margin: '16px' }}>
      <Card 
        title={<Title level={3} style={{ margin: 0, textAlign: 'center' }}>All Vehicles</Title>}
        style={{ height: '45rem', overflow: 'auto' }}
        bodyStyle={{ padding: '12px 24px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <Space>
            <Input
              placeholder="Enter Vehicle Number..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{ width: '350px' }}
            />
            <Button 
              type="primary" 
              icon={<SearchOutlined />} 
              onClick={handleSearch}
            >
              Search
            </Button>
          </Space>
        </div>
        
        <Table 
          columns={columns} 
          dataSource={vehicles} 
          rowKey="id"
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
        />
      </Card>
    </div>
  );
};

export default ViewAllVehicles;
