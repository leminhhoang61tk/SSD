import { useState, useEffect } from "react";
import axios from "axios";
import { Card, Row, Col, Modal, Table, Button, Statistic } from "antd";
import { toast, ToastContainer } from "react-toastify";
import revenue_pic from "../images/revenue.png";
import salaryicon from "../images/salary_mng.png";
import totalbookings from "../images/totalbookings.png";
import newbookings from "../images/newbookings.png";
import newbookingsamount from "../images/newbookingamount.png";
import totalvehicles from "../images/vehicles.png";
import stoppedvehicle from "../images/stopped truck.png";
import runningvehicles from "../images/running trucks.png";
import notifications from "../images/notifications.png";
import newdueamount from "../images/newdueamount.png";
import totaldueamount from "../images/totaldueamounts.png";
import fuelexpenses from "../images/fuelexpenses.png";
import otherexpenses from "../images/otherexpenses.png";
import total_expenses from "../images/total_expenses.png";
import warehouse from "../images/warehouse.png";
import totalProducts from "../images/total_products.png";
import lowStock from "../images/low_stock.png";
import outOfStock from "../images/out_of_stock.png";
import DashboardBookings from "./DashboardBookings";

const Dashboard = () => {
  const [showModal, setShowModal] = useState(false);
  const [data, setData] = useState({
    tripDetails: [],
    alertNotifications: [],
  });
  const [warehouseData, setWarehouseData] = useState({
    totalWarehouses: 0,
    totalProducts: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
  });
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  useEffect(() => {
    const retrieveDashboardData = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8080/api/transport/client/booking/admin/dashboard"
        );
        setData(response.data);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        toast.error("Failed to load dashboard data");
      }
    };

    const fetchWarehouseData = async () => {
      try {
        const warehousesResponse = await fetch(
          "http://localhost:8080/api/warehouses"
        );
        const warehouses = await warehousesResponse.json();
        const itemsResponse = await fetch("http://localhost:8080/api/items");
        const items = await itemsResponse.json();

        setWarehouseData({
          totalWarehouses: warehouses.length,
          totalProducts: items.length,
          lowStockItems: items.filter(
            (item) => item.quantityInStock > 0 && item.quantityInStock < 100
          ).length,
          outOfStockItems: items.filter((item) => item.quantityInStock === 0)
            .length,
        });
      } catch (error) {
        console.error("Error fetching warehouse data:", error);
        toast.error("Failed to load warehouse data");
      }
    };

    retrieveDashboardData();
    fetchWarehouseData();
  }, []);


  const markNotificationAsRead = (alertId) => {
    fetch(
      `http://localhost:8080/api/transport/client/booking/dashboard/alert/read?alertId=${alertId}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      }
    )
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            toast.success(res.responseMessage);
            setTimeout(() => window.location.reload(true), 1000);
          } else {
            toast.error(res.responseMessage);
          }
        });
      })
      .catch((error) => {
        console.error(error);
        toast.error("Server error occurred");
      });
  };

  const columns = [
    {
      title: "Vehicle No.",
      dataIndex: "vehicleNo",
      key: "vehicleNo",
    },
    {
      title: "Registration No.",
      dataIndex: "vehicleRegistrationNo",
      key: "vehicleRegistrationNo",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Last Date",
      dataIndex: "lastDate",
      key: "lastDate",
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button
          type="primary"
          onClick={() => markNotificationAsRead(record.id)}
        >
          Mark Read
        </Button>
      ),
    },
  ];

  const StatCard = ({ title, value, icon, prefix, suffix, color }) => (
    <Card
      hoverable
      style={{
        borderRadius: 12,
        borderLeft: `4px solid ${color}`,
        marginBottom: 16,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      }}
    >
      <Statistic
        title={<span style={{ fontWeight: 600, fontSize: 16 }}>{title}</span>}
        value={value}
        prefix={icon}
        suffix={suffix}
        valueStyle={{
          color,
          fontWeight: 700,
          fontSize: 26,
        }}
      />
    </Card>
  );

  return (
    <div style={{ padding: 24 }}>
      <h1
        style={{
          marginBottom: 24,
          fontWeight: 700,
          fontSize: 28,
          color: "#1a1a1a",
        }}
      >
        DASHBOARD OVERVIEW
      </h1>

      <Row gutter={[16, 16]}>
        {/* Vehicles */}
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Total Vehicles"
            value={data.totalVehicle}
            icon={
              <img
                src={totalvehicles}
                alt="Total"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#1890ff"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Running Vehicles"
            value={data.runningVehicle}
            icon={
              <img
                src={runningvehicles}
                alt="Running"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#52c41a"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Stopped Vehicles"
            value={data.stoppedVehicle}
            icon={
              <img
                src={stoppedvehicle}
                alt="Stopped"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#f5222d"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <div onClick={() => setShowModal(true)} style={{ cursor: "pointer" }}>
            <StatCard
              title="Alerts"
              value={data.totalAlertNotification}
              icon={
                <img
                  src={notifications}
                  alt="Alerts"
                  style={{ width: 36, marginRight: 8 }}
                />
              }
              color="#faad14"
            />
          </div>
        </Col>

        {/* Warehouse */}
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Total Warehouses"
            value={warehouseData.totalWarehouses}
            icon={
              <img
                src={warehouse}
                alt="Warehouse"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#722ed1"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Total Products"
            value={warehouseData.totalProducts}
            icon={
              <img
                src={totalProducts}
                alt="Products"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#13c2c2"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Low Stock"
            value={warehouseData.lowStockItems}
            icon={
              <img
                src={lowStock}
                alt="Low Stock"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#fa8c16"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Out of Stock"
            value={warehouseData.outOfStockItems}
            icon={
              <img
                src={outOfStock}
                alt="Out of Stock"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#f5222d"
          />
        </Col>

        {/* Bookings */}
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Total Bookings"
            value={data.totalBookedOrder}
            icon={
              <img
                src={totalbookings}
                alt="Bookings"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#1890ff"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="New Bookings"
            value={data.todayNewBooking}
            icon={
              <img
                src={newbookings}
                alt="New Bookings"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#52c41a"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Total Revenue"
            value={data.totalAmountBooked}
            prefix="₫"
            icon={
              <img
                src={revenue_pic}
                alt="Revenue"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#722ed1"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="New Revenue"
            value={data.totalNewBookedAmount}
            prefix="₫"
            icon={
              <img
                src={newbookingsamount}
                alt="New Revenue"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#13c2c2"
          />
        </Col>

        {/* Financials */}
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Total Due"
            value={data.totalDueAmount}
            prefix="₫"
            icon={
              <img
                src={totaldueamount}
                alt="Total Due"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#fa8c16"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="New Due"
            value={data.totalNewDueAmount}
            prefix="₫"
            icon={
              <img
                src={newdueamount}
                alt="New Due"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#f5222d"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Fuel Expenses"
            value={data.todaysFuelExpense}
            prefix="₫"
            icon={
              <img
                src={fuelexpenses}
                alt="Fuel"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#1890ff"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Other Expenses"
            value={data.todaysOtherExpense}
            prefix="₫"
            icon={
              <img
                src={otherexpenses}
                alt="Expenses"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#722ed1"
          />
        </Col>

        {/* Payroll */}
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Salary Paid"
            value={data.todaysSalaryPaid}
            prefix="₫"
            icon={
              <img
                src={salaryicon}
                alt="Salary"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#52c41a"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="Total Expenses"
            value={data.todaysTotalExpense}
            prefix="₫"
            icon={
              <img
                src={total_expenses}
                alt="Total Expenses"
                style={{ width: 36, marginRight: 8 }}
              />
            }
            color="#f5222d"
          />
        </Col>
      </Row>

      {/* Keep existing modal and other components */}
      <DashboardBookings />

      <Modal
        title={<span style={{ fontWeight: 700 }}>Alert Notifications</span>}
        visible={showModal}
        onCancel={() => setShowModal(false)}
        footer={[
          <Button key="back" onClick={() => setShowModal(false)}>
            Close
          </Button>,
        ]}
        width={800}
      >
        <Table
          columns={columns}
          dataSource={data.alertNotifications}
          rowKey="id"
          pagination={false}
        />
      </Modal>

      <ToastContainer />
    </div>
  );
};

export default Dashboard;
