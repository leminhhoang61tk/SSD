import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import { 
  Typography, Button, Table, Modal, Form, Input, 
  Select, Card, Row, Col, Space, message, Spin, InputNumber
} from 'antd';
import { 
  PlusOutlined, EditOutlined, SwapOutlined, 
  ExclamationCircleOutlined 
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const InventoryPage = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [warehouseItems, setWarehouseItems] = useState([]);
  const [items, setItems] = useState([]);
  const [isItemModalVisible, setIsItemModalVisible] = useState(false);
  const [isTransferModalVisible, setIsTransferModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [transferLoading, setTransferLoading] = useState(false);
  const [form] = Form.useForm();
  const [transferForm] = Form.useForm();
  
  const [currentItem, setCurrentItem] = useState({
    warehouseId: '',
    itemId: '',
    quantity: '',
    position: ''
  });
  
  const [transaction, setTransaction] = useState({
    sourceWarehouseId: '',
    destinationWarehouseId: '',
    itemId: '',
    quantity: '',
    maxQuantity: 0,
    referenceId: '',
    notes: '',
    createdBy: 'admin'
  });

  const generateUniqueId = () => {
    const timestamp = Date.now();
    const shortUuid = uuidv4().split('-')[0]; // Get the first part of UUID (8 characters)
    return `TR-${timestamp}-${shortUuid}`;
  };

  // Set up interceptor for Axios to handle errors
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        console.error('API Error:', error.response || error);
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  useEffect(() => {
    fetchWarehouses();
    fetchItems();
  }, []);

  useEffect(() => {
    if (selectedWarehouse) {
      fetchWarehouseItems(selectedWarehouse);
    }
  }, [selectedWarehouse]);

  const fetchWarehouses = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/warehouses');
      setWarehouses(response.data);
      if (response.data.length > 0 && !selectedWarehouse) {
        setSelectedWarehouse(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      message.error('Cannot download the warehouse list');
    }
  };

  const fetchItems = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/items');
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
      message.error('Unable to download the product list');
    }
  };

  const fetchWarehouseItems = async (warehouseId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/inventory/warehouse/${warehouseId}/items`);
      setWarehouseItems(response.data);
    } catch (error) {
      console.error('Error fetching warehouse items:', error);
      message.error('Unable to download product lists in the warehouse');
    }
  };

  // Function to send transaction with better error handling
  const sendTransaction = async (payload) => {
    try {
      const response = await axios.post('http://localhost:8080/api/inventory/transactions', payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      // Handle different types of errors
      if (error.response) {
        // Error from server with status code
        const status = error.response.status;
        const errorMessage = error.response.data.message || 'Error from the server';

        if (status === 400) {
          throw new Error(`Invalid data: ${errorMessage}`);
        } else if (status === 404) {
          throw new Error(`Unable to find resources: ${errorMessage}`);
        } else if (status === 500) {
          throw new Error(`Server error: ${errorMessage}`);
        } else {
          throw new Error(`Error (${status}): ${errorMessage}`);
        }
      } else if (error.request) {
        // No response received from server
        throw new Error('No response from the server. Please check the network connection.');
      } else {
        // Error setting up request
        throw new Error(`Error: ${error.message}`);
      }
    }
  };

  const getWarehouseName = (warehouseId) => {
    const warehouse = warehouses.find(w => w.id === warehouseId);
    return warehouse ? warehouse.name : 'Unknown';
  };

  const handleWarehouseChange = (value) => {
    setSelectedWarehouse(value);
  };

  const showItemModal = (item = null) => {
    if (item) {
      form.setFieldsValue({
        warehouseId: item.warehouse.id,
        itemId: item.item.id,
        quantity: item.quantity,
        position: item.position || ''
      });
      setCurrentItem({
        id: item.id,
        warehouseId: item.warehouse.id,
        itemId: item.item.id,
        quantity: item.quantity,
        position: item.position || ''
      });
      setEditMode(true);
    } else {
      form.setFieldsValue({
        warehouseId: selectedWarehouse,
        itemId: '',
        quantity: '',
        position: ''
      });
      setCurrentItem({
        warehouseId: selectedWarehouse,
        itemId: '',
        quantity: '',
        position: ''
      });
      setEditMode(false);
    }
    setIsItemModalVisible(true);
  };

  const showTransferModal = () => {
    const referenceId = generateUniqueId();
    transferForm.setFieldsValue({
      sourceWarehouseId: selectedWarehouse,
      destinationWarehouseId: '',
      itemId: '',
      quantity: '',
      referenceId,
      notes: ''
    });
    setTransaction({
      sourceWarehouseId: selectedWarehouse,
      destinationWarehouseId: '',
      itemId: '',
      quantity: '',
      maxQuantity: 0,
      referenceId,
      notes: '',
      createdBy: 'admin'
    });
    setIsTransferModalVisible(true);
  };

  const handleItemModalCancel = () => {
    setIsItemModalVisible(false);
    form.resetFields();
  };

  const handleTransferModalCancel = () => {
    setIsTransferModalVisible(false);
    transferForm.resetFields();
  };

  const handleItemFormFinish = async (values) => {
    try {
      // Create payload according to API structure
      const payload = {
        warehouseId: Number(values.warehouseId),
        itemId: Number(values.itemId),
        quantity: Number(values.quantity),
        position: values.position || ''
      };

      if (editMode) {
        await axios.put(`http://localhost:8080/api/inventory/warehouse-items/${currentItem.id}`, payload);
        message.success('Update products in successful warehouse');
      } else {
        await axios.post('http://localhost:8080/api/inventory/warehouse-items', payload);
        message.success('Add products to successful warehouse');
      }
      fetchWarehouseItems(selectedWarehouse);
      setIsItemModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error('Error saving warehouse item:', error);
      message.error('Error when saving product information in the warehouse');
    }
  };

  const handleTransferFormFinish = async (values) => {
    // Validate input data
    if (values.sourceWarehouseId === values.destinationWarehouseId) {
      message.warning('Source warehouse and destination warehouse cannot be the same');
      return;
    }

    if (parseFloat(values.quantity) <= 0) {
      message.warning('The number must be greater than 0');
      return;
    }

    const selectedItem = warehouseItems.find(item => item.item.id === parseInt(values.itemId));
    const maxQuantity = selectedItem ? selectedItem.quantity : 0;

    if (parseFloat(values.quantity) > maxQuantity) {
      message.warning('The number of transfer cannot be greater than the current quantity');
      return;
    }

    setTransferLoading(true);
    try {
      // Convert data to numbers before sending
      const sourceWarehouseId = parseInt(values.sourceWarehouseId, 10);
      const destWarehouseId = parseInt(values.destinationWarehouseId, 10);
      const itemId = parseInt(values.itemId, 10);
      const quantity = parseFloat(values.quantity);

      // Step 1: EXPORT from source warehouse
      const exportPayload = {
        warehouseId: sourceWarehouseId,
        itemId: itemId,
        quantity: quantity,
        transactionType: 'EXPORT',
        referenceId: `${values.referenceId}-OUT`,
        notes: `Move to ${getWarehouseName(destWarehouseId)} - ${values.notes}`,
        createdBy: values.createdBy || 'system'
      };

      console.log('Sending export payload:', exportPayload);

      // Use separate try-catch for each request for better error handling
      try {
        await sendTransaction(exportPayload);
      } catch (exportError) {
        throw new Error(`Error when exporting: ${exportError.message}`);
      }

      // Step 2: IMPORT to destination warehouse
      const importPayload = {
        warehouseId: destWarehouseId,
        itemId: itemId,
        quantity: quantity,
        transactionType: 'IMPORT',
        referenceId: `${values.referenceId}-IN`,
        notes: `IMPORT from the warehouse ${getWarehouseName(sourceWarehouseId)} - ${values.notes}`,
        createdBy: values.createdBy || 'system'
      };

      console.log('Sending import payload:', importPayload);

      try {
        await sendTransaction(importPayload);
      } catch (importError) {
        // If import fails, need to notify and possibly rollback export
        console.error('Import failed, may need manual intervention:', importError);
        throw new Error(`Error when imported: ${importError.message}`);
      }

      // Refresh data after successful transfer
      await fetchWarehouseItems(selectedWarehouse);

      message.success('Successful warehouse transfer!');
      setIsTransferModalVisible(false);
      transferForm.resetFields();
    } catch (error) {
      console.error('Error transferring item:', error);
      message.error(error.message || 'The error is not determined when moving the warehouse');
    } finally {
      setTransferLoading(false);
    }
  };

  const handleItemIdChange = (value) => {
    const selectedItem = warehouseItems.find(item => item.item.id === parseInt(value));
    const maxQuantity = selectedItem ? selectedItem.quantity : 0;
    
    transferForm.setFieldsValue({
      maxQuantity
    });
    
    setTransaction(prev => ({
      ...prev,
      itemId: value,
      maxQuantity
    }));
  };

  // Table columns
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Product name',
      key: 'name',
      render: (_, record) => record.item?.name || 'N/A',
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: 'Location',
      dataIndex: 'position',
      key: 'position',
      render: (text) => text || 'N/A',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="primary" 
          icon={<EditOutlined />} 
          onClick={() => showItemModal(record)}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={
          <Title level={4} style={{ margin: 0, textAlign: 'center' }}>
            Inventory management
          </Title>
        }
        style={{ marginBottom: '24px' }}
      >
        <Row gutter={[24, 24]}>
          <Col xs={24} md={8}>
            <Card title="Choose a warehouse" bordered={false}>
              <Select
                style={{ width: '100%' }}
                value={selectedWarehouse}
                onChange={handleWarehouseChange}
                placeholder="Select a warehouse"
              >
                {warehouses.map((warehouse) => (
                  <Option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </Option>
                ))}
              </Select>
            </Card>
          </Col>
          
          <Col xs={24} md={16}>
            <Card title="Action" bordered={false}>
              <Space>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => showItemModal()}
                  disabled={!selectedWarehouse}
                >
                  Add products to the warehouse
                </Button>
                <Button
                  type="default"
                  icon={<SwapOutlined />}
                  onClick={showTransferModal}
                  disabled={!selectedWarehouse}
                >
                  Transfer Warehouse
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </Card>

      <Card title="List of products in the warehouse">
        <Table
          columns={columns}
          dataSource={warehouseItems}
          rowKey="id"
          locale={{
            emptyText: 'There is no product in this warehouse'
          }}
        />
      </Card>

      {/* Add/Edit Item Modal */}
      <Modal
        title={editMode ? 'Update products in the warehouse' : 'Add products to the warehouse'}
        open={isItemModalVisible}
        onCancel={handleItemModalCancel}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleItemFormFinish}
        >
          <Form.Item
            name="warehouseId"
            label="Warehouse"
            rules={[{ required: true, message: 'Please select a warehouse' }]}
          >
            <Select placeholder="Select warehouse">
              {warehouses.map((warehouse) => (
                <Option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="itemId"
            label="Product"
            rules={[{ required: true, message: 'Please select a product' }]}
          >
            <Select placeholder="Select product" disabled={editMode}>
              {items.map((item) => (
                <Option key={item.id} value={item.id}>
                  {item.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="quantity"
            label="Quantity"
            rules={[{ required: true, message: 'Please enter quantity' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="Enter quantity" />
          </Form.Item>

          <Form.Item
            name="position"
            label="Location in the warehouse"
          >
            <Input placeholder="Enter location" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleItemModalCancel}>Cancel</Button>
              <Button type="primary" htmlType="submit">
                {editMode ? 'Update' : 'Add new'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Transfer Modal */}
      <Modal
        title="Transfer of products between warehouses"
        open={isTransferModalVisible}
        onCancel={handleTransferModalCancel}
        footer={null}
        width={700}
      >
        <Form
          form={transferForm}
          layout="vertical"
          onFinish={handleTransferFormFinish}
        >
          <Form.Item
            name="sourceWarehouseId"
            label="Source"
            rules={[{ required: true, message: 'Please select source warehouse' }]}
          >
            <Select placeholder="Select source warehouse">
              {warehouses.map((warehouse) => (
                <Option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="destinationWarehouseId"
            label="Destination warehouse"
            rules={[{ required: true, message: 'Please select destination warehouse' }]}
          >
            <Select placeholder="Select destination warehouse">
              {warehouses.map((warehouse) => (
                <Option 
                  key={warehouse.id} 
                  value={warehouse.id} 
                  disabled={warehouse.id === parseInt(transferForm.getFieldValue('sourceWarehouseId'))}
                >
                  {warehouse.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="itemId"
            label="Product"
            rules={[{ required: true, message: 'Please select a product' }]}
          >
            <Select 
              placeholder="Select product"
              onChange={handleItemIdChange}
            >
              {warehouseItems.map((item) => (
                <Option key={item.id} value={item.item.id}>
                  {item.item.name} (Exist: {item.quantity})
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="quantity"
            label={`Quantity (maximum: ${transaction.maxQuantity})`}
            rules={[
              { required: true, message: 'Please enter quantity' },
              { 
                validator: (_, value) => {
                  if (value > transaction.maxQuantity) {
                    return Promise.reject('Quantity exceeds available stock');
                  }
                  if (value <= 0) {
                    return Promise.reject('Quantity must be greater than 0');
                  }
                  return Promise.resolve();
                }
              }
            ]}
          >
            <InputNumber 
              min={1} 
              max={transaction.maxQuantity} 
              style={{ width: '100%' }} 
              placeholder="Enter quantity" 
            />
          </Form.Item>

          <Form.Item
            name="referenceId"
            label="Reference code"
          >
            <Input placeholder="Enter reference code" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="Note"
          >
            <TextArea rows={3} placeholder="Enter notes" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleTransferModalCancel} disabled={transferLoading}>Cancel</Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={transferLoading}
                icon={<SwapOutlined />}
              >
                {transferLoading ? 'Processing...' : 'Transfer warehouse'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InventoryPage;
