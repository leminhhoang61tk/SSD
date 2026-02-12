import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Typography, Button, Table, Modal, Form, Input, 
  Select, Card, Space, message, Spin, InputNumber, 
  Tag, Popconfirm
} from 'antd';
import { 
  PlusOutlined, EditOutlined, DeleteOutlined, 
  ExclamationCircleOutlined 
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const ItemsPage = () => {
  const [form] = Form.useForm();
  const [items, setItems] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const initialItemState = {
    name: '',
    description: '',
    category: '',
    unit: '',
    unitPrice: 0,
    quantityInStock: 0,
    status: 'ACTIVE'
  };
  
  const [currentItem, setCurrentItem] = useState(initialItemState);
  
  const categories = [
    'Electronics', 'Food', 'Household Appliances', 'Fashion', 'Cosmetics', 'Other'
  ];
  
  const units = [
    'item', 'pieces', 'box', 'kg', 'package', 'liters', 'set'
  ];

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/items');
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
      message.error('Error when downloading product data');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditMode(false);
    form.setFieldsValue(initialItemState);
    setCurrentItem(initialItemState);
    setIsModalVisible(true);
  };

  const handleEdit = (item) => {
    setEditMode(true);
    form.setFieldsValue(item);
    setCurrentItem(item);
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = () => {
    form.validateFields()
      .then(async (values) => {
        try {
          const itemData = {
            name: values.name,
            description: values.description || '',
            category: values.category,
            unit: values.unit,
            unitPrice: Number(values.unitPrice) || 0,
            quantityInStock: Number(values.quantityInStock) || 0,
            status: values.status || 'ACTIVE'
          };

          if (editMode) {
            await axios.put(`http://localhost:8080/api/items/${currentItem.id}`, itemData);
            message.success('Successful product update');
          } else {
            await axios.post('http://localhost:8080/api/items', itemData);
            message.success('Add new products successfully');
          }

          setIsModalVisible(false);
          form.resetFields();
          fetchItems();
        } catch (error) {
          console.error('Error saving item:', error);
          message.error(`Error when saving the product: ${error.response?.data?.message || error.message}`);
        }
      })
      .catch(info => {
        console.log('Validate Failed:', info);
      });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:8080/api/items/${id}`);
      message.success('Delete products successfully');
      fetchItems();
    } catch (error) {
      console.error('Error deleting item:', error);
      message.error('Error when deleting the product');
    }
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) return '0 VND';
    return `${Number(price).toLocaleString()} VND`;
  };

  const getStatusTag = (status) => {
    switch(status) {
      case 'ACTIVE':
        return <Tag color="success">In stock</Tag>;
      case 'INACTIVE':
        return <Tag color="error">Stop business</Tag>;
      case 'OUT_OF_STOCK':
        return <Tag color="warning">Out of stock</Tag>;
      default:
        return <Tag>Other</Tag>;
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Product name',
      key: 'name',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{record.name}</Text>
          {record.description && (
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.description}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: 'Unit',
      dataIndex: 'unit',
      key: 'unit',
    },
    {
      title: 'Unit price (VND)',
      key: 'unitPrice',
      render: (_, record) => formatPrice(record.unitPrice),
    },
    {
      title: 'Quantity',
      dataIndex: 'quantityInStock',
      key: 'quantityInStock',
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => getStatusTag(record.status),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button 
            type="primary" 
            icon={<EditOutlined />} 
            size="small" 
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Confirm delete"
            description="Are you sure you want to delete this product?"
            onConfirm={() => handleDelete(record.id)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Button 
              type="primary" 
              danger 
              icon={<DeleteOutlined />} 
              size="small" 
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={
          <Title level={4} style={{ margin: 0, textAlign: 'center' }}>
            Product management
          </Title>
        }
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            Add product
          </Button>
        }
      >
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <Spin size="large" />
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={items}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: 'No product data' }}
          />
        )}
      </Card>

      <Modal
        title={editMode ? 'Product repair' : 'Add new products'}
        open={isModalVisible}
        onCancel={handleCancel}
        onOk={handleSubmit}
        okText="Save"
        cancelText="Cancel"
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={currentItem}
        >
          <Form.Item
            name="name"
            label="Product name"
            rules={[{ required: true, message: 'Please enter the product name' }]}
          >
            <Input placeholder="Enter product name" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea rows={3} placeholder="Enter product description" />
          </Form.Item>

          <div style={{ display: 'flex', gap: '16px' }}>
            <Form.Item
              name="category"
              label="Category"
              rules={[{ required: true, message: 'Please select a product category' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Select category">
                {categories.map((category) => (
                  <Option key={category} value={category}>
                    {category}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="unit"
              label="Unit"
              rules={[{ required: true, message: 'Please choose the unit' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Select unit">
                {units.map((unit) => (
                  <Option key={unit} value={unit}>
                    {unit}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <Form.Item
              name="unitPrice"
              label="Unit price (VND)"
              style={{ flex: 1 }}
            >
              <InputNumber 
                min={0} 
                style={{ width: '100%' }} 
                placeholder="Enter unit price"
                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => value.replace(/\$\s?|(,*)/g, '')}
              />
            </Form.Item>

            <Form.Item
              name="quantityInStock"
              label="Quantity in the warehouse"
              style={{ flex: 1 }}
            >
              <InputNumber 
                min={0} 
                style={{ width: '100%' }} 
                placeholder="Enter quantity"
              />
            </Form.Item>
          </div>

          <Form.Item
            name="status"
            label="Status"
          >
            <Select placeholder="Select status">
              <Option value="ACTIVE">In stock</Option>
              <Option value="INACTIVE">Stopping business</Option>
              <Option value="OUT_OF_STOCK">Out of stock</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ItemsPage;
