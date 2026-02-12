import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Card,
  Typography,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Table,
  Tabs,
  Row,
  Col,
  Descriptions,
  Divider,
  message,
  Space,
} from "antd";
import {
  FileOutlined,
  UserAddOutlined,
  CarOutlined,
  ShoppingOutlined,
  DollarOutlined,
  EditOutlined,
  DownloadOutlined,
  PlusOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";

import { QRCodeSVG } from "qrcode.react";

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const BookingDetail = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [vehicleForm] = Form.useForm();
  const [itemForm] = Form.useForm();
  const [tripChargesForm] = Form.useForm();
  const [tripPriceForm] = Form.useForm();

  const [booking, setBooking] = useState(null);
  const [allEmployee, setAllEmployee] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showTripChargesModal, setShowTripChargesModal] = useState(false);
  const [showTripPriceModal, setShowTripPriceModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  const [showVietQrModal, setShowVietQrModal] = useState(false);

  // Form states
  const [employeeId, setEmployeeId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [itemDetail, setItemDetail] = useState({
    itemNameDetails: "",
    itemQuantity: "",
    actualWeight: "",
    grossWeight: "",
    weightType: "",
    rateAsPer: "",
    clientTripId: bookingId,
  });

  const [tripChargesDetail, setTripChargesDetail] = useState({
    additionalCharges: "",
    serviceCharges: "",
    pickupDropCharges: "",
    otherCharges: "",
    gstApplicable: "",
    gstNumber: "",
    cgstRate: "",
    sgstRate: "",
    clientTripId: bookingId,
  });

  const [tripPriceDetail, setTripPriceDetail] = useState({
    rate: "",
    totalAmount: "",
    advanceAmount: "",
    receivedAmount: "",
    dueAmount: "",
    paymentStatus: "",
    clientTripId: bookingId,
  });

  useEffect(() => {
    const getBookingDetails = async () => {
      const bookingDetails = await retrieveBookingDetails();
      if (bookingDetails) {
        setBooking(bookingDetails.booking);
      }
    };

    const getAllUsers = async () => {
      const allUsers = await retrieveAllUser();
      if (allUsers) {
        setAllEmployee(allUsers.users);
      }
    };

    const getAllVehicles = async () => {
      const vehicleResponse = await retrieveAllVehicles();
      if (vehicleResponse) {
        setVehicles(vehicleResponse.vehicles);
      }
    };

    getAllVehicles();
    getAllUsers();
    getBookingDetails();
  }, [bookingId]);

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

  const retrieveAllUser = async () => {
    const response = await axios.get(
      "http://localhost:8080/api/user/fetch/role-wise?role=Employee"
    );
    return response.data;
  };

  const retrieveBookingDetails = async () => {
    const response = await axios.get(
      `http://localhost:8080/api/transport/client/booking/fetch?bookingId=${bookingId}`
    );
    return response.data;
  };

  const handleItemInput = (e) => {
    setItemDetail({ ...itemDetail, [e.target.name]: e.target.value });
  };

  const handleTripChargesInput = (e) => {
    setTripChargesDetail({
      ...tripChargesDetail,
      [e.target.name]: e.target.value,
    });
  };

  const handleTripPriceInput = (e) => {
    setTripPriceDetail({
      ...tripPriceDetail,
      [e.target.name]: e.target.value,
    });
  };

  const showReceiptDocModal = (docFileName) => {
    setSelectedDoc(docFileName);
    setShowDocModal(true);
  };

  const updateBookingDetails = () => {
    navigate(`/admin/booking/${bookingId}/update`, { state: booking });
  };

  const updateBookingDocument = () => {
    navigate("/admin/booking/document/update", { state: booking });
  };

  const handleEmployeeAddSubmit = () => {
    fetch(
      `http://localhost:8080/api/transport/client/booking/employee/add?bookingId=${bookingId}&employeeId=${employeeId}`,
      {
        method: "PUT",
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

  const handleVehicleAddSubmit = () => {
    fetch(
      `http://localhost:8080/api/transport/client/booking/vehicle/add?bookingId=${bookingId}&vehicleId=${vehicleId}`,
      {
        method: "PUT",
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

  const handleItemFormSubmit = () => {
    fetch("http://localhost:8080/api/transport/client/booking/item/add", {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        // Authorization: "Bearer " + admin_jwtToken,
      },
      body: JSON.stringify(itemDetail),
    })
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            message.success(res.responseMessage);
            setTimeout(() => {
              window.location.reload(true);
            }, 1000);
          } else if (!res.success) {
            message.error(res.responseMessage);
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

  const handleTripChargesFormSubmit = () => {
    fetch(
      "http://localhost:8080/api/transport/client/booking/trip/charges/add",
      {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          // Authorization: "Bearer " + admin_jwtToken,
        },
        body: JSON.stringify(tripChargesDetail),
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

  const handleTripPriceFormSubmit = () => {
    fetch(
      "http://localhost:8080/api/transport/client/booking/price/detail/add",
      {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          // Authorization: "Bearer " + admin_jwtToken,
        },
        body: JSON.stringify(tripPriceDetail),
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

  const downloadInvoicePDF = () => {
    fetch(
      `http://localhost:8080/api/transport/client/booking/generate/invoice?bookingId=${bookingId}`,
      {
        method: "GET",
        headers: {
          Accept: "application/pdf",
          "Content-Type": "application/json",
          // Authorization: "Bearer " + admin_jwtToken,
        },
      }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch the PDF.");
        }
        return response.blob();
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "invoice.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch((error) => {
        console.error("Error downloading the PDF:", error);
        message.error("Failed to download invoice");
      });
  };

  if (!booking)
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <Typography.Title level={4}>Loading...</Typography.Title>
      </div>
    );

  // Table columns definitions
  const vehicleColumns = [
    { title: "Vehicle Name", dataIndex: "name", key: "name" },
    { title: "Company Name", dataIndex: "companyName", key: "companyName" },
    {
      title: "Registration No",
      dataIndex: "registrationNumber",
      key: "registrationNumber",
    },
    { title: "Driver's License", dataIndex: "passingType", key: "passingType" },
  ];

  const employeeColumns = [
    {
      title: "Name",
      key: "name",
      render: (_, record) => `${record.firstName} ${record.lastName}`,
    },
    { title: "Mobile", dataIndex: "phoneNo", key: "phoneNo" },
    { title: "Email", dataIndex: "emailId", key: "emailId" },
    { title: "PAN No", dataIndex: ["employee", "panNumber"], key: "panNumber" },
    { title: "Role", dataIndex: ["employee", "role"], key: "role" },
    {
      title: "Aadhar No",
      dataIndex: ["employee", "aadharNumber"],
      key: "aadharNumber",
    },
    {
      title: "License No",
      key: "licenseNumber",
      render: (_, record) => record.employee.licenseNumber || "N/A",
    },
  ];

  const itemColumns = [
    {
      title: "Item Name",
      dataIndex: "itemNameDetails",
      key: "itemNameDetails",
    },
    { title: "Quantity", dataIndex: "itemQuantity", key: "itemQuantity" },
    { title: "Actual Weight", dataIndex: "actualWeight", key: "actualWeight" },
    { title: "Gross Weight", dataIndex: "grossWeight", key: "grossWeight" },
    { title: "Weight Type", dataIndex: "weightType", key: "weightType" },
    { title: "Rate As Per", dataIndex: "rateAsPer", key: "rateAsPer" },
  ];

  const fuelExpenseColumns = [
    {
      title: "Expense Time",
      dataIndex: "expenseTime",
      key: "expenseTime",
      render: (text) => new Date(text).toLocaleString(),
    },
    { title: "Fuel Type", dataIndex: "fuelType", key: "fuelType" },
    { title: "Vendor Name", dataIndex: "vendorName", key: "vendorName" },
    { title: "Starting Km", dataIndex: "startingKm", key: "startingKm" },
    { title: "Current Km", dataIndex: "currentKm", key: "currentKm" },
    { title: "Filled Litres", dataIndex: "filledLitre", key: "filledLitre" },
    { title: "Amount", dataIndex: "amount", key: "amount" },
    { title: "Payment Mode", dataIndex: "paymentMode", key: "paymentMode" },
    {
      title: "Payment Details",
      dataIndex: "paymentDetails",
      key: "paymentDetails",
    },
    {
      title: "Receipt",
      key: "receipt",
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<FileOutlined />}
          onClick={() => showReceiptDocModal(record.receiptUpload)}
        >
          View
        </Button>
      ),
    },
    { title: "Remark", dataIndex: "remark", key: "remark" },
  ];

  const otherExpenseColumns = [
    { title: "Expense Date", dataIndex: "expenseTime", key: "expenseTime" },
    { title: "Vendor Name", dataIndex: "vendorName", key: "vendorName" },
    { title: "Expense Type", dataIndex: "expenseType", key: "expenseType" },
    { title: "Location", dataIndex: "locationDetails", key: "locationDetails" },
    { title: "City", dataIndex: "city", key: "city" },
    { title: "Pin Code", dataIndex: "pinCode", key: "pinCode" },
    { title: "State", dataIndex: "state", key: "state" },
    { title: "Amount", dataIndex: "amount", key: "amount" },
    { title: "Payment Mode", dataIndex: "paymentMode", key: "paymentMode" },
    {
      title: "Receipt",
      key: "receipt",
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<FileOutlined />}
          onClick={() => showReceiptDocModal(record.receiptUpload)}
        >
          View
        </Button>
      ),
    },
  ];

  const handleVietQrPayment = () => {
    fetch(
      `http://localhost:8080/api/transport/client/booking/payment/vietqr?bookingId=${bookingId}`,
      {
        method: "PUT",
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
            message.success("Thanh toán giả lập thành công!");
            setShowVietQrModal(false);
            setTimeout(() => {
              window.location.reload(true);
            }, 1500);
          } else {
            message.error(
              res.responseMessage || "Có lỗi xảy ra khi xử lý thanh toán."
            );
          }
        });
      })
      .catch((error) => {
        console.error(error);
        message.error("Không thể kết nối đến máy chủ.");
      });
  };

  const generateVietQRString = () => {
    if (!booking || !booking.priceDetails) return "";

    const bankId = "970408";
    const accountNumber = "123456789";
    const amount = booking.priceDetails.dueAmount;
    const description = `Thanh toan don hang ${
      booking.invoiceNumber || bookingId
    }`;

    return `00020101021238570010A0000007270127000697040801${
      bankId.length
    }${bankId}02${String(accountNumber).length}${accountNumber}5303704540${
      String(amount).length
    }${amount}5802VN62${String(description).length}${description.replace(
      / /g,
      "%20"
    )}6304`;
  };

  return (
    <div style={{ padding: "16px" }}>
      <Card
        title={
          <Title level={3} style={{ margin: 0, textAlign: "center" }}>
            Booking Details
          </Title>
        }
        style={{ marginBottom: "24px" }}
      >
        <Tabs defaultActiveKey="1">
          <TabPane tab="Basic Information" key="1">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Descriptions title="Basic Information" bordered column={1}>
                  <Descriptions.Item label="Trip Name">
                    {booking.name}
                  </Descriptions.Item>
                  <Descriptions.Item label="Added Date">
                    {new Date(parseInt(booking.addedDateTime)).toLocaleString()}
                  </Descriptions.Item>
                  <Descriptions.Item label="Start Time">
                    {new Date(parseInt(booking.startDateTime)).toLocaleString()}
                  </Descriptions.Item>
                  <Descriptions.Item label="Vendor Name">
                    {booking.vendorName}
                  </Descriptions.Item>
                  <Descriptions.Item label="Starting Odometer">
                    {booking.startKm}
                  </Descriptions.Item>
                  <Descriptions.Item label="Ending Odometer">
                    {booking.closeKm}
                  </Descriptions.Item>
                  <Descriptions.Item label="Delivery Time">
                    {new Date(
                      parseInt(booking.deliveredDateTime)
                    ).toLocaleString()}
                  </Descriptions.Item>
                  <Descriptions.Item label="Delivery Status">
                    {booking.deliveryStatus}
                  </Descriptions.Item>
                  <Descriptions.Item label="Document">
                    <Button
                      type="primary"
                      icon={<FileOutlined />}
                      onClick={() => setShowModal(true)}
                    >
                      View Document
                    </Button>
                  </Descriptions.Item>
                </Descriptions>
              </Col>

              <Col span={12}>
                <Descriptions
                  title="Payment and Status Information"
                  bordered
                  column={1}
                >
                  <Descriptions.Item label="Distance Traveled">
                    {booking.totalKm}
                  </Descriptions.Item>
                  <Descriptions.Item label="Transportation Mode">
                    {booking.transportationMode}
                  </Descriptions.Item>
                  <Descriptions.Item label="Paid By">
                    {booking.paidBy}
                  </Descriptions.Item>
                  <Descriptions.Item label="Payment Paid By">
                    {booking.paymentPaidBy}
                  </Descriptions.Item>
                  <Descriptions.Item label="Tax Paid By">
                    {booking.taxPaidBy}
                  </Descriptions.Item>
                  <Descriptions.Item label="Invoice Name">
                    {booking.invoiceName}
                  </Descriptions.Item>
                  <Descriptions.Item label="Invoice Number">
                    {booking.invoiceNumber}
                  </Descriptions.Item>
                  <Descriptions.Item label="Payment Due Date">
                    {booking.paymentDueDate}
                  </Descriptions.Item>
                  <Descriptions.Item label="Payment Status">
                    {booking.paymentStatus}
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    {booking.status}
                  </Descriptions.Item>
                </Descriptions>
              </Col>
            </Row>

            <Divider />

            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Descriptions
                  title="From Client (Consignore)"
                  bordered
                  column={1}
                >
                  <Descriptions.Item label="Name">
                    {booking.fromClient.name}
                  </Descriptions.Item>
                  <Descriptions.Item label="Contact No">
                    {booking.fromClient.contactNumber}
                  </Descriptions.Item>
                  <Descriptions.Item label="GST No">
                    {booking.fromClient.gstNumber}
                  </Descriptions.Item>
                </Descriptions>
              </Col>

              <Col span={12}>
                <Descriptions title="To Client (Consignee)" bordered column={1}>
                  <Descriptions.Item label="Name">
                    {booking.toClient.name}
                  </Descriptions.Item>
                  <Descriptions.Item label="Contact No">
                    {booking.toClient.contactNumber}
                  </Descriptions.Item>
                  <Descriptions.Item label="GST No">
                    {booking.toClient.gstNumber}
                  </Descriptions.Item>
                </Descriptions>
              </Col>
            </Row>

            <Divider />

            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Descriptions title="Booking Point Station" bordered column={1}>
                  <Descriptions.Item label="City">
                    {booking.bookingPointStation.city}
                  </Descriptions.Item>
                  <Descriptions.Item label="State">
                    {booking.bookingPointStation.state}
                  </Descriptions.Item>
                  <Descriptions.Item label="Address">
                    {booking.bookingPointStation.fullAddress}
                  </Descriptions.Item>
                </Descriptions>
              </Col>

              <Col span={12}>
                <Descriptions
                  title="Delivery Point Station"
                  bordered
                  column={1}
                >
                  <Descriptions.Item label="City">
                    {booking.deliveryPointStation.city}
                  </Descriptions.Item>
                  <Descriptions.Item label="State">
                    {booking.deliveryPointStation.state}
                  </Descriptions.Item>
                  <Descriptions.Item label="Address">
                    {booking.deliveryPointStation.fullAddress}
                  </Descriptions.Item>
                </Descriptions>
              </Col>
            </Row>
          </TabPane>

          <TabPane tab="Vehicles" key="2">
            <Title level={5}>Vehicles Used for Delivery</Title>
            <Table
              dataSource={booking.vehicles}
              columns={vehicleColumns}
              rowKey="id"
              pagination={false}
            />
          </TabPane>

          <TabPane tab="Employees" key="3">
            <Title level={5}>Employees Involved in Client Trip</Title>
            <Table
              dataSource={booking.employees}
              columns={employeeColumns}
              rowKey="id"
              scroll={{ x: "max-content" }}
              pagination={false}
            />
          </TabPane>

          <TabPane tab="Items" key="4">
            <Title level={5}>Item Details</Title>
            {booking.itemDetails && booking.itemDetails.length > 0 ? (
              <Table
                dataSource={booking.itemDetails}
                columns={itemColumns}
                rowKey="id"
                pagination={false}
              />
            ) : (
              <Text type="secondary">No items present</Text>
            )}
          </TabPane>

          <TabPane tab="Charges" key="5">
            <Title level={5}>Charges Details</Title>
            {booking.chargesDetails ? (
              <Descriptions bordered>
                <Descriptions.Item label="Additional Charges">
                  {booking.chargesDetails.additionalCharges}
                </Descriptions.Item>
                <Descriptions.Item label="Service Charges">
                  {booking.chargesDetails.serviceCharges}
                </Descriptions.Item>
                <Descriptions.Item label="Pickup/Drop Charges">
                  {booking.chargesDetails.pickupDropCharges}
                </Descriptions.Item>
                <Descriptions.Item label="Other Charges">
                  {booking.chargesDetails.otherCharges}
                </Descriptions.Item>
                <Descriptions.Item label="GST Applicable">
                  {booking.chargesDetails.gstApplicable}
                </Descriptions.Item>
                <Descriptions.Item label="GST Number">
                  {booking.chargesDetails.gstNumber}
                </Descriptions.Item>
                <Descriptions.Item label="CGST Rate">
                  {booking.chargesDetails.cgstRate}%
                </Descriptions.Item>
                <Descriptions.Item label="SGST Rate">
                  {booking.chargesDetails.sgstRate}%
                </Descriptions.Item>
              </Descriptions>
            ) : (
              <Text type="secondary">No charges details present</Text>
            )}
          </TabPane>

          <TabPane tab="Price Details" key="6">
            <Title level={5}>Price Details</Title>
            {booking.priceDetails ? (
              <Descriptions bordered>
                <Descriptions.Item label="Rate">
                  {booking.priceDetails.rate}
                </Descriptions.Item>
                <Descriptions.Item label="Total Amount">
                  {booking.priceDetails.totalAmount}
                </Descriptions.Item>
                <Descriptions.Item label="Advance Amount">
                  {booking.priceDetails.advanceAmount}
                </Descriptions.Item>
                <Descriptions.Item label="Received Amount">
                  {booking.priceDetails.receivedAmount}
                </Descriptions.Item>
                <Descriptions.Item label="Due Amount">
                  {booking.priceDetails.dueAmount}
                </Descriptions.Item>
                <Descriptions.Item label="Payment Status">
                  {booking.priceDetails.paymentStatus}
                </Descriptions.Item>
              </Descriptions>
            ) : (
              <Text type="secondary">No price details present</Text>
            )}
          </TabPane>

          <TabPane tab="Expenses" key="7">
            <Title level={5}>Fuel Expenses</Title>
            {booking.fuelExpenses && booking.fuelExpenses.length > 0 ? (
              <Table
                dataSource={booking.fuelExpenses}
                columns={fuelExpenseColumns}
                rowKey="id"
                scroll={{ x: "max-content" }}
                pagination={{ pageSize: 5 }}
              />
            ) : (
              <Text type="secondary">
                No fuel expenses present for this Trip
              </Text>
            )}

            <Divider />

            <Title level={5}>Other Expenses</Title>
            {booking.otherExpenses && booking.otherExpenses.length > 0 ? (
              <Table
                dataSource={booking.otherExpenses}
                columns={otherExpenseColumns}
                rowKey="id"
                scroll={{ x: "max-content" }}
                pagination={{ pageSize: 5 }}
              />
            ) : (
              <Text type="secondary">
                Other expenses not present for this booking.
              </Text>
            )}
          </TabPane>
        </Tabs>

        <Divider />

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            onClick={() => setShowBranchModal(true)}
          >
            Add Employee
          </Button>

          <Button
            type="primary"
            icon={<CarOutlined />}
            onClick={() => setShowVehicleModal(true)}
          >
            Add Vehicle
          </Button>

          <Button
            type="primary"
            icon={<ShoppingOutlined />}
            onClick={() => setShowItemModal(true)}
          >
            Add Item
          </Button>

          {(!booking.chargesDetails ||
            Object.keys(booking.chargesDetails).length === 0) && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setShowTripChargesModal(true)}
            >
              Add Trip Charges
            </Button>
          )}

          {(!booking.priceDetails ||
            Object.keys(booking.priceDetails).length === 0) && (
            <Button
              type="primary"
              icon={<DollarOutlined />}
              onClick={() => setShowTripPriceModal(true)}
            >
              Add Trip Price
            </Button>
          )}

          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={updateBookingDetails}
          >
            Update Booking Details
          </Button>

          <Button
            type="primary"
            icon={<FileOutlined />}
            onClick={updateBookingDocument}
          >
            Update Booking Document
          </Button>

          {booking.priceDetails &&
            (booking.paymentStatus === "Pending" ||
              booking.paymentStatus === "Not Paid" ||
              booking.paymentStatus === "To be Pay" ||
              booking.priceDetails.paymentStatus === "To be Pay") && (
              <Button
                type="primary"
                icon={<QrcodeOutlined />}
                onClick={() => setShowVietQrModal(true)}
                style={{ backgroundColor: "#28a745", borderColor: "#28a745" }}
              >
                Payment by VietQR
              </Button>
            )}

          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={downloadInvoicePDF}
          >
            Download PDF
          </Button>
        </div>
      </Card>

      {/* Document Modal */}
      <Modal
        title="Document"
        open={showModal}
        onCancel={() => setShowModal(false)}
        width="80%"
        style={{ top: 20 }}
        footer={[
          <Button key="close" onClick={() => setShowModal(false)}>
            Close
          </Button>,
        ]}
      >
        <iframe
          src={`http://localhost:8080/api/user/document/${booking.document}/view`}
          width="100%"
          height="600px"
          style={{ border: "none" }}
          title="Document Preview"
        />
      </Modal>

      {/* Receipt Document Modal */}
      <Modal
        title="Receipt Document"
        open={showDocModal}
        onCancel={() => setShowDocModal(false)}
        width="80%"
        style={{ top: 20 }}
        footer={[
          <Button key="close" onClick={() => setShowDocModal(false)}>
            Close
          </Button>,
        ]}
      >
        <iframe
          src={`http://localhost:8080/api/user/document/${selectedDoc}/view`}
          width="100%"
          height="600px"
          style={{ border: "none" }}
          title="Receipt Preview"
        />
      </Modal>

      {/* Add Employee Modal */}
      <Modal
        title="Add Employee"
        open={showBranchModal}
        onCancel={() => setShowBranchModal(false)}
        footer={null}
      >
        <Form onFinish={handleEmployeeAddSubmit}>
          <Form.Item
            name="employeeId"
            label="Employee"
            rules={[{ required: true, message: "Please select an employee" }]}
          >
            <Select
              placeholder="Select Employee"
              onChange={(value) => setEmployeeId(value)}
            >
              {allEmployee.map((employee) => (
                <Option key={employee.id} value={employee.id}>
                  {`${employee.firstName}${employee.lastName} [${employee.employee.role}]`}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              Add Employee
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Vehicle Modal */}
      <Modal
        title="Add Vehicle"
        open={showVehicleModal}
        onCancel={() => setShowVehicleModal(false)}
        footer={null}
      >
        <Form onFinish={handleVehicleAddSubmit}>
          <Form.Item
            name="vehicleId"
            label="Vehicle"
            rules={[{ required: true, message: "Please select a vehicle" }]}
          >
            <Select
              placeholder="Select Vehicle"
              onChange={(value) => setVehicleId(value)}
            >
              {vehicles.map((vehicle) => (
                <Option key={vehicle.id} value={vehicle.id}>
                  {`${vehicle.name} [${vehicle.passingType}]`}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              Add Vehicle
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Item Modal */}
      <Modal
        title="Add Item Detail"
        open={showItemModal}
        onCancel={() => setShowItemModal(false)}
        footer={null}
      >
        <Form onFinish={handleItemFormSubmit}>
          <Form.Item
            name="itemNameDetails"
            label="Item Name/Details"
            rules={[{ required: true, message: "Please enter item name" }]}
          >
            <Input
              placeholder="Enter item name or details"
              name="itemNameDetails"
              value={itemDetail.itemNameDetails}
              onChange={handleItemInput}
            />
          </Form.Item>

          <Form.Item
            name="itemQuantity"
            label="Item Quantity"
            rules={[{ required: true, message: "Please enter quantity" }]}
          >
            <Input
              placeholder="Enter item quantity"
              name="itemQuantity"
              value={itemDetail.itemQuantity}
              onChange={handleItemInput}
            />
          </Form.Item>

          <Form.Item
            name="actualWeight"
            label="Actual Weight"
            rules={[{ required: true, message: "Please enter actual weight" }]}
          >
            <Input
              placeholder="Enter actual weight"
              name="actualWeight"
              value={itemDetail.actualWeight}
              onChange={handleItemInput}
            />
          </Form.Item>

          <Form.Item
            name="grossWeight"
            label="Gross Weight"
            rules={[{ required: true, message: "Please enter gross weight" }]}
          >
            <Input
              placeholder="Enter gross weight"
              name="grossWeight"
              value={itemDetail.grossWeight}
              onChange={handleItemInput}
            />
          </Form.Item>

          <Form.Item
            name="weightType"
            label="Weight Type"
            rules={[{ required: true, message: "Please select weight type" }]}
          >
            <Select
              placeholder="Select Weight Type"
              name="weightType"
              value={itemDetail.weightType}
              onChange={(value) =>
                setItemDetail({ ...itemDetail, weightType: value })
              }
            >
              <Option value="KG">KG</Option>
              <Option value="Ton">Ton</Option>
              <Option value="Package">Package</Option>
              <Option value="Gram">Gram</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="rateAsPer"
            label="Rate As Per"
            rules={[{ required: true, message: "Please select rate type" }]}
          >
            <Select
              placeholder="Select Rate As Per"
              name="rateAsPer"
              value={itemDetail.rateAsPer}
              onChange={(value) =>
                setItemDetail({ ...itemDetail, rateAsPer: value })
              }
            >
              <Option value="KG">KG</Option>
              <Option value="Ton">Ton</Option>
              <Option value="Package">Package</Option>
              <Option value="Gram">Gram</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              Add Item
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="VietQR Payment"
        open={showVietQrModal}
        onCancel={() => setShowVietQrModal(false)}
        footer={[
          <Button key="back" onClick={() => setShowVietQrModal(false)}>
            Cancel
          </Button>,
          <Button key="submit" type="primary" onClick={handleVietQrPayment}>
            Paid mock
          </Button>,
        ]}
      >
        <div style={{ textAlign: "center", padding: "20px" }}>
          <Title level={5}>Scan QR code to pay</Title>
          <Text>
            Amount to be paid:{" "}
            <Text strong style={{ color: "red", fontSize: "1.2em" }}>
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(booking.priceDetails?.dueAmount || 0)}
            </Text>
          </Text>
          <div style={{ margin: "20px 0" }}>
            {/* highlight-start */}
            {/* 2. Sửa tên component ở đây */}
            <QRCodeSVG value={generateVietQRString()} size={256} />
            {/* highlight-end */}
          </div>
          <Text type="secondary">
            Content: Thanh toan don hang {booking.invoiceNumber || bookingId}
          </Text>
          <Divider />
          <Text strong>
            This is the interface setup. Click the "Paid mock" button to complete.
          </Text>
        </div>
      </Modal>

      {/* Add Trip Charges Modal */}
      <Modal
        title="Add Trip Charges Detail"
        open={showTripChargesModal}
        onCancel={() => setShowTripChargesModal(false)}
        footer={null}
      >
        <Form onFinish={handleTripChargesFormSubmit}>
          <Form.Item
            name="additionalCharges"
            label="Additional Charges"
            rules={[
              { required: true, message: "Please enter additional charges" },
            ]}
          >
            <Input
              placeholder="Enter additional charges"
              name="additionalCharges"
              value={tripChargesDetail.additionalCharges}
              onChange={handleTripChargesInput}
            />
          </Form.Item>

          <Form.Item
            name="serviceCharges"
            label="Service Charges"
            rules={[
              { required: true, message: "Please enter service charges" },
            ]}
          >
            <Input
              placeholder="Enter service charges"
              name="serviceCharges"
              value={tripChargesDetail.serviceCharges}
              onChange={handleTripChargesInput}
            />
          </Form.Item>

          <Form.Item
            name="pickupDropCharges"
            label="PickUp/Drop Charges"
            rules={[
              { required: true, message: "Please enter pickup/drop charges" },
            ]}
          >
            <Input
              placeholder="Enter pickup/drop charges"
              name="pickupDropCharges"
              value={tripChargesDetail.pickupDropCharges}
              onChange={handleTripChargesInput}
            />
          </Form.Item>

          <Form.Item
            name="otherCharges"
            label="Other Charges"
            rules={[{ required: true, message: "Please enter other charges" }]}
          >
            <Input
              placeholder="Enter other charges"
              name="otherCharges"
              value={tripChargesDetail.otherCharges}
              onChange={handleTripChargesInput}
            />
          </Form.Item>

          <Form.Item
            name="gstApplicable"
            label="GST Applicable"
            rules={[
              { required: true, message: "Please select GST applicability" },
            ]}
          >
            <Select
              placeholder="Select GST Applicable"
              name="gstApplicable"
              value={tripChargesDetail.gstApplicable}
              onChange={(value) =>
                setTripChargesDetail({
                  ...tripChargesDetail,
                  gstApplicable: value,
                })
              }
            >
              <Option value="Yes">Yes</Option>
              <Option value="No">No</Option>
            </Select>
          </Form.Item>

          {tripChargesDetail.gstApplicable === "Yes" && (
            <>
              <Form.Item
                name="gstNumber"
                label="GST Number"
                rules={[{ required: true, message: "Please enter GST number" }]}
              >
                <Input
                  placeholder="Enter GST number"
                  name="gstNumber"
                  value={tripChargesDetail.gstNumber}
                  onChange={handleTripChargesInput}
                />
              </Form.Item>

              <Form.Item
                name="cgstRate"
                label="CGST Rate"
                rules={[{ required: true, message: "Please enter CGST rate" }]}
              >
                <Input
                  placeholder="Enter CGST rate"
                  name="cgstRate"
                  value={tripChargesDetail.cgstRate}
                  onChange={handleTripChargesInput}
                />
              </Form.Item>

              <Form.Item
                name="sgstRate"
                label="SGST Rate"
                rules={[{ required: true, message: "Please enter SGST rate" }]}
              >
                <Input
                  placeholder="Enter SGST rate"
                  name="sgstRate"
                  value={tripChargesDetail.sgstRate}
                  onChange={handleTripChargesInput}
                />
              </Form.Item>
            </>
          )}

          <Form.Item>
            <Button type="primary" htmlType="submit">
              Add Trip Charges
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Trip Price Modal */}
      <Modal
        title="Add Trip Price Detail"
        open={showTripPriceModal}
        onCancel={() => setShowTripPriceModal(false)}
        footer={null}
      >
        <Form onFinish={handleTripPriceFormSubmit}>
          <Form.Item
            name="rate"
            label="Rate"
            rules={[{ required: true, message: "Please enter rate" }]}
          >
            <Input
              placeholder="Enter rate"
              name="rate"
              value={tripPriceDetail.rate}
              onChange={handleTripPriceInput}
            />
          </Form.Item>

          <Form.Item
            name="totalAmount"
            label="Total Amount"
            rules={[{ required: true, message: "Please enter total amount" }]}
          >
            <Input
              placeholder="Enter total amount"
              name="totalAmount"
              value={tripPriceDetail.totalAmount}
              onChange={handleTripPriceInput}
            />
          </Form.Item>

          <Form.Item
            name="advanceAmount"
            label="Advance Amount"
            rules={[{ required: true, message: "Please enter advance amount" }]}
          >
            <Input
              placeholder="Enter advance amount"
              name="advanceAmount"
              value={tripPriceDetail.advanceAmount}
              onChange={handleTripPriceInput}
            />
          </Form.Item>

          <Form.Item
            name="receivedAmount"
            label="Received Amount"
            rules={[
              { required: true, message: "Please enter received amount" },
            ]}
          >
            <Input
              placeholder="Enter received amount"
              name="receivedAmount"
              value={tripPriceDetail.receivedAmount}
              onChange={handleTripPriceInput}
            />
          </Form.Item>

          <Form.Item
            name="dueAmount"
            label="Due Amount"
            rules={[{ required: true, message: "Please enter due amount" }]}
          >
            <Input
              placeholder="Enter due amount"
              name="dueAmount"
              value={tripPriceDetail.dueAmount}
              onChange={handleTripPriceInput}
            />
          </Form.Item>

          <Form.Item
            name="paymentStatus"
            label="Payment Status"
            rules={[
              { required: true, message: "Please select payment status" },
            ]}
          >
            <Select
              placeholder="Select Payment Status"
              name="paymentStatus"
              value={tripPriceDetail.paymentStatus}
              onChange={(value) =>
                setTripPriceDetail({ ...tripPriceDetail, paymentStatus: value })
              }
            >
              <Option value="Paid">Paid</Option>
              <Option value="Advance">Advance</Option>
              <Option value="To be Pay">To be Pay</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              Save Trip Price Details
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BookingDetail;
