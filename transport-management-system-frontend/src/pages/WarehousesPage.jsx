import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Layout,
  Typography,
  Button,
  Table,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Tag,
  Space,
  message,
  Spin,
  Card
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons';

const { Title } = Typography;
const { Content } = Layout;
const { Option } = Select;

const WarehousesPage = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);
  const [warehouseToDelete, setWarehouseToDelete] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/warehouses');
      setWarehouses(response.data);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      message.error('Error when downloading warehouse data');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditMode(false);
    form.resetFields();
    form.setFieldsValue({
      status: 'ACTIVE'
    });
    setModalVisible(true);
  };

  const handleEdit = (warehouse) => {
    setEditMode(true);
    form.setFieldsValue({
      id: warehouse.id,
      name: warehouse.name,
      address: warehouse.address,
      capacity: warehouse.capacity,
      status: warehouse.status
    });
    setModalVisible(true);
  };

  const handleDelete = (id) => {
    setWarehouseToDelete(id);
    setConfirmDeleteVisible(true);
  };

  const confirmDelete = async () => {
    try {
      await axios.delete(`http://localhost:8080/api/warehouses/${warehouseToDelete}`);
      message.success('Delete successful warehouses');
      fetchWarehouses();
    } catch (error) {
      console.error('Error deleting warehouse:', error);
      message.error('Error when deleting warehouse');
    } finally {
      setConfirmDeleteVisible(false);
      setWarehouseToDelete(null);
    }
  };

  const handleModalCancel = () => {
    setModalVisible(false);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      const warehouseData = {
        name: values.name,
        address: values.address,
        capacity: values.capacity,
        status: values.status
      };

      if (editMode) {
        await axios.put(`http://localhost:8080/api/warehouses/${values.id}`, warehouseData);
        message.success('Successful warehouse update');
      } else {
        await axios.post('http://localhost:8080/api/warehouses', warehouseData);
        message.success('Add a new successful warehouse');
      }
      
      setModalVisible(false);
      fetchWarehouses();
    } catch (error) {
      console.error('Error saving warehouse:', error);
      
      if (error.response) {
        console.error('Error status:', error.response.status);
        console.error('Error data:', error.response.data);
      }
      
      message.error(`Error when saving warehouse: ${error.response?.data?.message || error.message}`);
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Warehouse name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: 'Capacity',
      dataIndex: 'capacity',
      key: 'capacity',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        let color = 'green';
        let text = 'Active';
        
        if (status === 'INACTIVE') {
          color = 'red';
          text = 'Inactive';
        } else if (status === 'MAINTENANCE') {
          color = 'orange';
          text = 'Maintenance';
        }
        
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEdit(record)}
          />
          <Button 
            type="text" 
            danger 
            icon={<DeleteOutlined />} 
            onClick={() => handleDelete(record.id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <Layout>
      <Content style={{ padding: '24px' }}>
        <Card>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <Title level={4}>Warehouse Management</Title>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              Add warehouse
            </Button>
          </div>
          
          <Table
            columns={columns}
            dataSource={warehouses}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Spin spinning={loading}>No warehouse data</Spin> }}
          />
        </Card>
        
        {/* Add/Edit Modal */}
        <Modal
          title={editMode ? 'Edit warehouse' : 'Add new warehouse'}
          open={modalVisible}
          onCancel={handleModalCancel}
          footer={null}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            {editMode && (
              <Form.Item name="id" hidden>
                <Input />
              </Form.Item>
            )}
            
            <Form.Item
              name="name"
              label="Warehouse name"
              rules={[{ required: true, message: 'Please enter warehouse name' }]}
            >
              <Input />
            </Form.Item>
            
            <Form.Item
              name="address"
              label="Address"
              rules={[{ required: true, message: 'Please enter address' }]}
            >
              <Input />
            </Form.Item>
            
            <Form.Item
              name="capacity"
              label="Capacity"
              rules={[
                { required: true, message: 'Please enter capacity' },
                { type: 'number', min: 1, message: 'Capacity must be a positive number' }
              ]}
            >
              <InputNumber style={{ width: '100%' }} />
            </Form.Item>
            
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true, message: 'Please select status' }]}
            >
              <Select>
                <Option value="ACTIVE">Active</Option>
                <Option value="INACTIVE">Inactive</Option>
                <Option value="MAINTENANCE">Maintenance</Option>
              </Select>
            </Form.Item>
            
            <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
              <Space>
                <Button onClick={handleModalCancel}>Cancel</Button>
                <Button type="primary" htmlType="submit">
                  Save
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>
        
        {/* Delete Confirmation Modal */}
        <Modal
          title="Confirm delete"
          open={confirmDeleteVisible}
          onCancel={() => setConfirmDeleteVisible(false)}
          onOk={confirmDelete}
          okText="Delete"
          okButtonProps={{ danger: true }}
          cancelText="Cancel"
        >
          <p>Are you sure you want to delete this warehouse?</p>
        </Modal>
      </Content>
    </Layout>
  );
};

export default WarehousesPage;
