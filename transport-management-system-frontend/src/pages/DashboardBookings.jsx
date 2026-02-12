import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { Table, Button, DatePicker, Space, Card, notification } from "antd";
import { DownloadOutlined, ReloadOutlined } from "@ant-design/icons";


const DashboardBookings = ({ item }) => {
  // State management
  const [trips, setTrips] = useState(item || []);
  const [dateRange, setDateRange] = useState([]);
  const [bookingData, setBookingData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  // API endpoints
  const API_URL = "http://localhost:8080/api/transport/client/booking";
  
  // Columns configuration for Ant Design Table
  const columns = [
    {
      title: 'Invoice',
      dataIndex: 'invoice',
      key: 'invoice',
      sorter: (a, b) => a.invoice.localeCompare(b.invoice),
    },
    {
      title: 'From Client',
      dataIndex: 'fromClientName',
      key: 'fromClientName',
    },
    {
      title: 'To Client',
      dataIndex: 'toClientName',
      key: 'toClientName',
    },
    {
      title: 'Pickup Point',
      dataIndex: 'pickUpPoint',
      key: 'pickUpPoint',
    },
    {
      title: 'Delivery Point',
      dataIndex: 'deliveryPoint',
      key: 'deliveryPoint',
    },
    {
      title: 'Total Amount',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount) => `VND${amount}`,
      sorter: (a, b) => a.totalAmount - b.totalAmount,
    },
    {
      title: 'Received Amount',
      dataIndex: 'receivedAmount',
      key: 'receivedAmount',
      render: (amount) => `VND${amount}`,
    },
    {
      title: 'Due Amount',
      dataIndex: 'dueAmount',
      key: 'dueAmount',
      render: (amount) => (
        <span style={{ color: amount > 0 ? '#f5222d' : '#52c41a' }}>
          VND{amount}
        </span>
      ),
    },
  ];

  // Fetch booking data
  const fetchBookingData = useCallback(async (startTime, endTime) => {
    setLoading(true);
    try {
      const endpoint = startTime && endTime 
        ? `${API_URL}/search/date-time?startTime=${startTime}&endTime=${endTime}`
        : `${API_URL}/todays`;
      
      const response = await axios.get(endpoint);
      setBookingData(response.data.tripDetails || []);
    } catch (error) {
      notification.error({
        message: 'Error',
        description: 'Failed to fetch booking data',
      });
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle date range change
  const handleDateChange = (dates) => {
    setDateRange(dates);
  };

  // Handle search
  const handleSearch = () => {
    if (dateRange?.length === 2) {
      const [start, end] = dateRange;
      fetchBookingData(start.valueOf(), end.valueOf());
    } else {
      notification.warning({
        message: 'Warning',
        description: 'Please select both start and end dates',
      });
    }
  };

  // Handle reset
  const handleReset = () => {
    setDateRange([]);
    fetchBookingData();
  };

  // Download Excel
  const handleDownload = () => {
    if (bookingData.length === 0) {
      notification.warning({
        message: 'No Data',
        description: 'There is no data to export',
      });
      return;
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(
      bookingData.map(trip => ({
        ...trip,
        totalAmount: `VND${trip.totalAmount}`,
        receivedAmount: `VND${trip.receivedAmount}`,
        dueAmount: `VND${trip.dueAmount}`,
      }))
    );
    
    XLSX.utils.book_append_sheet(wb, ws, "Booking Report");
    XLSX.writeFile(wb, `booking_report_${new Date().toISOString()}.xlsx`);
  };

  // Initial data load
  useEffect(() => {
    fetchBookingData();
  }, [fetchBookingData]);

  return (
    <Card 
      title="Client Bookings" 
      bordered={false}
      extra={
        <Space>
          <DatePicker.RangePicker 
            value={dateRange}
            onChange={handleDateChange}
            showTime={{ format: 'HH:mm' }}
            format="YYYY-MM-DD HH:mm"
          />
          <Button 
            type="primary" 
            icon={<ReloadOutlined />} 
            onClick={handleSearch}
          >
            Search
          </Button>
          <Button onClick={handleReset}>Reset</Button>
          <Button 
            type="primary" 
            icon={<DownloadOutlined />} 
            onClick={handleDownload}
          >
            Export
          </Button>
        </Space>
      }
    >
      <Table
        columns={columns}
        dataSource={bookingData}
        rowKey="invoice"
        loading={loading}
        resizeable={false}
        pagination={{
          ...pagination,
          total: bookingData.length,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50', '100'],
        }}
        onChange={(pagination) => setPagination(pagination)}
        scroll={{ x: 'max-content' }}
        bordered
      />
    </Card>
  );
};

export default DashboardBookings;