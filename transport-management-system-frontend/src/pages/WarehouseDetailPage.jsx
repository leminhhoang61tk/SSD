import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Card, 
  Typography, 
  Button, 
  Divider, 
  Row, 
  Col, 
  Descriptions, 
  Table, 
  Space, 
  message, 
  Spin,
  Modal
} from 'antd';
import { 
  ArrowLeftOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  AppstoreOutlined 
} from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;
const { confirm } = Modal;

const WarehouseDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [warehouse, setWarehouse] = useState(null);
  const [warehouseItems, setWarehouseItems] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchWarehouse(),
        fetchWarehouseItems(),
        fetchItems()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWarehouse = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/warehouses/${id}`);
      setWarehouse(response.data);
    } catch (error) {
      console.error('Error fetching warehouse:', error);
      message.error('Không thể tải thông tin kho');
      throw error;
    }
  };

  const fetchWarehouseItems = async () => {
    setTableLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/inventory/warehouse/${id}/items`);
      setWarehouseItems(response.data);
    } catch (error) {
      console.error('Error fetching warehouse items:', error);
      message.error('Không thể tải danh sách sản phẩm trong kho');
    } finally {
      setTableLoading(false);
    }
  };

  const fetchItems = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/items');
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  };

  const handleEdit = () => {
    navigate(`/warehouses/edit/${id}`);
  };

  const handleDelete = () => {
    confirm({
      title: 'Xác nhận xóa kho',
      content: 'Bạn có chắc chắn muốn xóa kho này? Hành động này không thể hoàn tác.',
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await axios.delete(`http://localhost:8080/api/warehouses/${id}`);
          message.success('Xóa kho thành công');
          setTimeout(() => {
            navigate('/warehouses');
          }, 2000);
        } catch (error) {
          console.error('Error deleting warehouse:', error);
          message.error('Lỗi khi xóa kho');
        }
      },
    });
  };

  // Tìm tên sản phẩm từ ID
  const getItemName = (itemId) => {
    const item = items.find(item => item.id === itemId);
    return item ? item.name : 'N/A';
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'itemId',
      key: 'itemId',
      render: (itemId) => getItemName(itemId),
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 120,
      render: (quantity) => <Text strong>{quantity}</Text>,
    },
    {
      title: 'Vị trí',
      dataIndex: 'location',
      key: 'location',
      render: (location) => location || 'N/A',
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>
          <Text>Đang tải...</Text>
        </div>
      </div>
    );
  }

  if (!warehouse) {
    return (
      <div style={{ padding: '24px' }}>
        <Card>
          <div style={{ textAlign: 'center' }}>
            <Title level={4}>Không tìm thấy kho</Title>
            <Button 
              type="primary"
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/warehouses')}
              style={{ marginTop: 16 }}
            >
              Quay lại
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button 
              type="text" 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/warehouses')}
              style={{ marginRight: 16 }}
            />
            <Title level={3} style={{ margin: 0 }}>
              Chi tiết kho: {warehouse.name}
            </Title>
          </div>
          <Space>
            <Button 
              type="default"
              icon={<EditOutlined />} 
              onClick={handleEdit}
            >
              Chỉnh sửa
            </Button>
            <Button 
              danger
              icon={<DeleteOutlined />} 
              onClick={handleDelete}
            >
              Xóa
            </Button>
          </Space>
        </div>
      </Card>

      <Row gutter={[24, 24]}>
        {/* Warehouse Information */}
        <Col xs={24} lg={8}>
          <Card title="Thông tin kho" style={{ height: '100%' }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="ID">
                <Text strong>{warehouse.id}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Tên kho">
                <Text strong>{warehouse.name}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Địa điểm">
                {warehouse.location}
              </Descriptions.Item>
              <Descriptions.Item label="Sức chứa">
                <Text strong>{warehouse.capacity}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Mô tả">
                {warehouse.description || 'Không có mô tả'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Warehouse Items */}
        <Col xs={24} lg={16}>
          <Card 
            title="Sản phẩm trong kho"
            extra={
              <Button 
                type="primary"
                icon={<AppstoreOutlined />}
                onClick={() => navigate('/inventory')}
              >
                Quản lý tồn kho
              </Button>
            }
          >
            <Table
              columns={columns}
              dataSource={warehouseItems.map(item => ({ ...item, key: item.id }))}
              loading={tableLoading}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => 
                  `${range[0]}-${range[1]} của ${total} sản phẩm`,
              }}
              locale={{
                emptyText: 'Không có sản phẩm nào trong kho này'
              }}
              scroll={{ x: 'max-content' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default WarehouseDetailPage;
