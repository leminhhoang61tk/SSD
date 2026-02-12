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
  message,
  Popconfirm
} from "antd";
import {
  SearchOutlined,
  EyeOutlined,
  DeleteOutlined,
  UserOutlined
} from "@ant-design/icons";

const { Title } = Typography;
const { Option } = Select;

const ViewAllEmployees = () => {
  const [allEmployee, setAllEmployee] = useState([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  
  const [nameForm] = Form.useForm();
  const [roleForm] = Form.useForm();

  const admin_jwtToken = sessionStorage.getItem("admin-jwtToken");
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployees();
  }, [name, role]);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      let response;
      
      if (name === "" && role === "") {
        response = await axios.get(
          "http://localhost:8080/api/user/fetch/role-wise?role=Employee",
          {
            headers: {
              // Authorization: "Bearer " + admin_jwtToken,
            },
          }
        );
      } else if (name !== "") {
        response = await axios.get(
          `http://localhost:8080/api/user/fetch/employee-name-wise?name=${name}`,
          {
            headers: {
              // Authorization: "Bearer " + admin_jwtToken,
            },
          }
        );
      } else {
        response = await axios.get(
          `http://localhost:8080/api/user/fetch/employees?role=${role}&status=Active`,
          {
            headers: {
              // Authorization: "Bearer " + admin_jwtToken,
            },
          }
        );
      }
      
      if (response.data && response.data.users) {
        setAllEmployee(response.data.users);
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
      message.error("Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  const handleNameSearch = (values) => {
    setName(values.name);
    setRole("");
    roleForm.resetFields();
  };

  const handleRoleSearch = (values) => {
    setRole(values.role);
    setName("");
    nameForm.resetFields();
  };

  const clearFilters = () => {
    setName("");
    setRole("");
    nameForm.resetFields();
    roleForm.resetFields();
  };

  const deleteEmployee = async (employeeId) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/user/employee/delete?employeeId=${employeeId}`,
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
        fetchEmployees(); // Refresh the list
      } else {
        message.error(result.responseMessage);
      }
    } catch (error) {
      console.error("Error deleting employee:", error);
      message.error("It seems server is down");
    }
  };

  const viewEmployeeDetail = (employeeId) => {
    navigate(`/admin/employee/${employeeId}/detail`);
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
      title: "Role",
      dataIndex: ["employee", "role"],
      key: "role",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => viewEmployeeDetail(record.id)}
          >
            View
          </Button>
          <Popconfirm
            title="Delete Employee"
            description="Are you sure you want to delete this employee?"
            onConfirm={() => deleteEmployee(record.id)}
            okText="Yes"
            cancelText="No"
            okType="danger"
          >
            <Button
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
    <div style={{ padding: "16px" }}>
      <Card
        title={
          <Title level={3} style={{ margin: 0, textAlign: "center" }}>
            All Employees
          </Title>
        }
        style={{ minHeight: "600px" }}
        className="shadow-lg"
      >
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          {/* Search Forms */}
          <Row gutter={[16, 16]} justify="center">
            <Col xs={24} md={12}>
              <Form
                form={nameForm}
                layout="inline"
                onFinish={handleNameSearch}
                style={{ display: "flex", justifyContent: "center" }}
              >
                <Form.Item
                  name="name"
                  style={{ flex: 1 }}
                  rules={[{ required: true, message: "Please enter a name" }]}
                >
                  <Input
                    placeholder="Enter Name..."
                    prefix={<UserOutlined />}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                    Search by Name
                  </Button>
                </Form.Item>
              </Form>
            </Col>
            
            <Col xs={24} md={12}>
              <Form
                form={roleForm}
                layout="inline"
                onFinish={handleRoleSearch}
                style={{ display: "flex", justifyContent: "center" }}
              >
                <Form.Item
                  name="role"
                  style={{ flex: 1 }}
                  rules={[{ required: true, message: "Please select a role" }]}
                >
                  <Select placeholder="Select Role" style={{ width: "100%" }}>
                    <Option value="Driver">Driver</Option>
                    <Option value="Helper">Helper</Option>
                    <Option value="Accountant">Accountant</Option>
                  </Select>
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                    Search by Role
                  </Button>
                </Form.Item>
              </Form>
            </Col>
          </Row>

          {/* Clear Filters Button */}
          {(name || role) && (
            <Row justify="center">
              <Col>
                <Button onClick={clearFilters}>
                  Clear Filters
                </Button>
              </Col>
            </Row>
          )}

          {/* Employee Table */}
          <Table
            columns={columns}
            dataSource={allEmployee.map(employee => ({ ...employee, key: employee.id }))}
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} employees`,
            }}
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: loading ? "Loading..." : "No employees found"
            }}
          />
        </Space>
      </Card>
    </div>
  );
};

export default ViewAllEmployees;
