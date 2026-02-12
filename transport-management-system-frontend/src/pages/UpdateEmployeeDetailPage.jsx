import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  Form, Input, Select, DatePicker, Button, Card, Typography,
  Row, Col, message, Divider, Space, Alert
} from "antd";
import { ArrowLeftOutlined, UserOutlined, SaveOutlined } from "@ant-design/icons";
import moment from "moment";

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const UpdateEmployeeDetailPage = () => {
  const location = useLocation();
  const { employeeId } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [user, setUser] = useState(location.state || null);
  const [employee, setEmployee] = useState({
    userId: user?.id,
    firstName: user?.firstName,
    lastName: user?.lastName,
    emailId: user?.emailId,
    phoneNo: user?.phoneNo,
    fullName: user?.employee?.fullName,
    panNumber: user?.employee?.panNumber,
    aadharNumber: user?.employee?.aadharNumber,
    licenseNumber: user?.employee?.licenseNumber,
    role: user?.employee?.role,
    fullAddress: user?.employee?.fullAddress,
    city: user?.employee?.city,
    pinCode: user?.employee?.pinCode,
    state: user?.employee?.state,
    country: user?.employee?.country,
    // Convert string dates to moment objects to fix the error
    licenseExpiryDate: user?.employee?.licenseExpiryDate ? moment(user?.employee?.licenseExpiryDate) : null,
    workStartDate: user?.employee?.workStartDate ? moment(user?.employee?.workStartDate) : null,
    workEndDate: user?.employee?.workEndDate ? moment(user?.employee?.workEndDate) : null,
    accountNumber: user?.employee?.accountNumber,
    ifscNumber: user?.employee?.ifscNumber,
    status: user?.employee?.status,
    comments: user?.employee?.comments,
  });

  const statesCities = {
    Hanoi: ["Hoan Kiem", "Ba Dinh", "Dong Da", "Cau Giay", "Hai Ba Trung"],
    HoChiMinh: ["District 1", "District 3", "District 7", "Tan Binh", "Go Vap"],
    DaNang: ["Hai Chau", "Thanh Khe", "Son Tra", "Lien Chieu", "Ngu Hanh Son"],
    HaiPhong: ["Ngo Quyen", "Le Chan", "Kien An", "Do Son", "Thuy Nguyen"],
    CanTho: ["Ninh Kieu", "Cai Rang", "Binh Thuy", "O Mon", "Thot Not"],
    QuangNinh: ["Ha Long", "Cam Pha", "Uong Bi", "Mong Cai", "Dong Trieu"],
    ThanhHoa: ["Thanh Hoa City", "Sam Son", "Bim Son", "Nghi Son", "Tinh Gia"],
    NgheAn: ["Vinh", "Cua Lo", "Thai Hoa", "Quynh Luu", "Dien Chau"],
    Hue: ["Hue City", "Huong Thuy", "Huong Tra", "Phong Dien", "Quang Dien"],
    QuangNam: ["Tam Ky", "Hoi An", "Dien Ban", "Nui Thanh", "Thang Binh"],
    QuangNgai: ["Quang Ngai City", "Duc Pho", "Son Tinh", "Binh Son", "Mo Duc"],
    BinhDinh: ["Quy Nhon", "An Nhon", "Tuy Phuoc", "Phu Cat", "Hoai Nhon"],
    KhanhHoa: ["Nha Trang", "Cam Ranh", "Ninh Hoa", "Van Ninh", "Dien Khanh"],
    LamDong: ["Da Lat", "Bao Loc", "Duc Trong", "Di Linh", "Don Duong"],
    DakLak: ["Buon Ma Thuot", "Buon Don", "Ea Kar", "Krong Bong", "Krong Nang"],
    DakNong: ["Gia Nghia", "Dak Mil", "Dak Song", "Cu Jut", "Krong No"],
    GiaLai: ["Pleiku", "An Khe", "Ayun Pa", "Chu Se", "Dak Doa"],
    KonTum: ["Kon Tum City", "Dak Ha", "Ngoc Hoi", "Sa Thay", "Dak To"],
    NinhThuan: ["Phan Rang-Thap Cham", "Ninh Hai", "Ninh Phuoc", "Thuan Nam", "Thuan Bac"],
    BinhThuan: ["Phan Thiet", "La Gi", "Ham Tan", "Bac Binh", "Tuy Phong"],
    DongNai: ["Bien Hoa", "Long Khanh", "Trang Bom", "Vinh Cuu", "Nhon Trach"],
    BinhDuong: ["Thu Dau Mot", "Di An", "Tan Uyen", "Ben Cat", "Phu Giao"],
    BaRiaVungTau: ["Vung Tau", "Ba Ria", "Phu My", "Long Dien", "Xuyen Moc"],
    AnGiang: ["Long Xuyen", "Chau Doc", "Tan Chau", "Thoai Son", "Chau Phu"],
    KienGiang: ["Rach Gia", "Ha Tien", "Phu Quoc", "Kien Luong", "Giong Rieng"],
    DongThap: ["Cao Lanh", "Sa Dec", "Hong Ngu", "Lai Vung", "Lap Vo"],
    LongAn: ["Tan An", "Duc Hoa", "Ben Luc", "Can Giuoc", "Can Duoc"],
    TienGiang: ["My Tho", "Cai Lay", "Go Cong", "Cai Be", "Cho Gao"],
    BenTre: ["Ben Tre City", "Mo Cay", "Ba Tri", "Giong Trom", "Binh Dai"],
    VinhLong: ["Vinh Long City", "Binh Minh", "Tam Binh", "Mang Thit", "Tra On"],
    TraVinh: ["Tra Vinh City", "Cang Long", "Cau Ke", "Cau Ngang", "Duyen Hai"],
    SocTrang: ["Soc Trang City", "Nga Nam", "Vinh Chau", "My Xuyen", "Tran De"],
    BacLieu: ["Bac Lieu City", "Hong Dan", "Phuoc Long", "Vinh Loi", "Dong Hai"],
    CaMau: ["Ca Mau City", "Nam Can", "Dam Doi", "Ngoc Hien", "Thoi Binh"],
    BacGiang: ["Bac Giang City", "Lang Giang", "Viet Yen", "Tan Yen", "Hiep Hoa"],
    BacKan: ["Bac Kan City", "Ba Be", "Ngan Son", "Cho Don", "Cho Moi"],
    CaoBang: ["Cao Bang City", "Trung Khanh", "Ha Quang", "Quang Hoa", "Bao Lac"],
    LangSon: ["Lang Son City", "Cao Loc", "Loc Binh", "Huu Lung", "Chi Lang"],
    HaGiang: ["Ha Giang City", "Dong Van", "Meo Vac", "Quan Ba", "Yen Minh"],
    TuyenQuang: ["Tuyen Quang City", "Ham Yen", "Chiem Hoa", "Son Duong", "Na Hang"],
    LaoCai: ["Lao Cai City", "Sa Pa", "Bat Xat", "Bao Thang", "Bao Yen"],
    YenBai: ["Yen Bai City", "Nghia Lo", "Van Chan", "Luc Yen", "Tran Yen"],
    PhuTho: ["Viet Tri", "Phu Tho Town", "Lam Thao", "Thanh Son", "Doan Hung"],
    ThaiNguyen: ["Thai Nguyen City", "Song Cong", "Pho Yen", "Dai Tu", "Phu Luong"],
    HoaBinh: ["Hoa Binh City", "Mai Chau", "Lac Son", "Tan Lac", "Kim Boi"],
    SonLa: ["Son La City", "Moc Chau", "Mai Son", "Thuan Chau", "Quynh Nhai"],
    DienBien: ["Dien Bien Phu", "Muong Lay", "Muong Cha", "Tuan Giao", "Dien Bien Dong"],
    LaiChau: ["Lai Chau City", "Tam Duong", "Phong Tho", "Than Uyen", "Muong Te"],
    QuangBinh: ["Dong Hoi", "Ba Don", "Quang Trach", "Bo Trach", "Le Thuy"],
    QuangTri: ["Dong Ha", "Quang Tri Town", "Gio Linh", "Hai Lang", "Vinh Linh"],
    HaTinh: ["Ha Tinh City", "Hong Linh", "Ky Anh", "Cam Xuyen", "Thach Ha"],
    NinhBinh: ["Ninh Binh City", "Tam Diep", "Gia Vien", "Hoa Lu", "Kim Son"],
    NamDinh: ["Nam Dinh City", "My Loc", "Hai Hau", "Xuan Truong", "Giao Thuy"],
    ThaiBinh: ["Thai Binh City", "Dong Hung", "Hung Ha", "Kien Xuong", "Tien Hai"],
    HaNam: ["Phu Ly", "Duy Tien", "Kim Bang", "Thanh Liem", "Ly Nhan"],
    HungYen: ["Hung Yen City", "Van Lam", "My Hao", "Van Giang", "Khoai Chau"],
    VinhPhuc: ["Vinh Yen", "Phuc Yen", "Tam Dao", "Yen Lac", "Lap Thach"],
    HaiDuong: ["Hai Duong City", "Chi Linh", "Cam Giang", "Nam Sach", "Thanh Mien"],
  };

  const states = Object.keys(statesCities);
  const countries = [
    "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", 
    "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", 
    "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", 
    "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", 
    "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", 
    "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", 
    "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)", 
    "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic", "Denmark", 
    "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", 
    "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", 
    "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", 
    "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", 
    "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", 
    "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", 
    "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", 
    "Korea (North)", "Korea (South)", "Kosovo", "Kuwait", "Kyrgyzstan", 
    "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", 
    "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", 
    "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", 
    "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", 
    "Montenegro", "Morocco", "Mozambique", "Myanmar (Burma)", "Namibia", 
    "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", 
    "Nigeria", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", 
    "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", 
    "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", 
    "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", 
    "Saint Vincent and the Grenadines", "Samoa", "San Marino", 
    "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", 
    "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", 
    "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", 
    "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", 
    "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", 
    "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", 
    "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", 
    "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", 
    "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
  ];

  const [selectedState, setSelectedState] = useState(employee.state || "");
  const [cities, setCities] = useState(statesCities[employee.state] || []);

  useEffect(() => {
    // Initialize form with employee data - convert string dates to moment objects
    const formData = {
      ...employee,
      // Safely convert dates to moment objects
      licenseExpiryDate: employee.licenseExpiryDate && moment.isMoment(employee.licenseExpiryDate) 
        ? employee.licenseExpiryDate 
        : employee.licenseExpiryDate 
          ? moment(employee.licenseExpiryDate) 
          : null,
      workStartDate: employee.workStartDate && moment.isMoment(employee.workStartDate) 
        ? employee.workStartDate 
        : employee.workStartDate 
          ? moment(employee.workStartDate) 
          : null,
      workEndDate: employee.workEndDate && moment.isMoment(employee.workEndDate) 
        ? employee.workEndDate 
        : employee.workEndDate 
          ? moment(employee.workEndDate) 
          : null,
    };

    form.setFieldsValue(formData);

    // Set initial cities based on state
    if (employee.state) {
      setSelectedState(employee.state);
      setCities(statesCities[employee.state] || []);
    }
  }, [form, employee]);

  const handleStateChange = (value) => {
    setSelectedState(value);
    setCities(statesCities[value] || []);
    form.setFieldsValue({ city: "" });

    setEmployee(prev => ({
      ...prev,
      state: value,
      city: ""
    }));
  };

  const handleFormValuesChange = (changedValues, allValues) => {
    setEmployee(prev => ({
      ...prev,
      ...changedValues
    }));
  };

  const onFinish = async (values) => {
    try {
      setLoading(true);
      
      // Format dates safely
      const formattedValues = {
        ...values,
        userId: employeeId,
        licenseExpiryDate: values.licenseExpiryDate && values.licenseExpiryDate.isValid() 
          ? values.licenseExpiryDate.format('YYYY-MM-DD') 
          : null,
        workStartDate: values.workStartDate && values.workStartDate.isValid() 
          ? values.workStartDate.format('YYYY-MM-DD') 
          : null,
        workEndDate: values.workEndDate && values.workEndDate.isValid() 
          ? values.workEndDate.format('YYYY-MM-DD') 
          : null,
      };

      if (!formattedValues.userId) {
        message.error("Employee ID is missing!");
        return;
      }

      const response = await axios.put(
        "http://localhost:8080/api/user/employee/detail/update",
        formattedValues,
        {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.success) {
        message.success(response.data.responseMessage || "Employee updated successfully!");
        setTimeout(() => {
          navigate(`/admin/employee/${employeeId}/detail`);
        }, 2000);
      } else {
        message.error(response.data.responseMessage || "Failed to update employee");
      }
    } catch (error) {
      console.error("Update error:", error);
      message.error(
        error.response?.data?.responseMessage || 
        "Server error occurred while updating employee"
      );
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate(`/admin/employee/${employeeId}/detail`);
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Card
        style={{ 
          maxWidth: 1200, 
          margin: '0 auto', 
          borderRadius: 12,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}
        bordered={false}
      >
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />} 
            onClick={goBack}
            style={{ marginBottom: 16 }}
          >
            Back to Employee Details
          </Button>
          
          <Title level={4} style={{ margin: 0, textAlign: 'center', color: '#1890ff' }}>
            <UserOutlined style={{ marginRight: 8 }} />
            Update Employee Information
          </Title>
        </div>

        {/* Employee Info Alert */}
        {user && (
          <Alert
            message="Employee Information"
            description={
              <div>
                <Text strong>Employee ID: </Text>{employeeId}<br/>
                <Text strong>Name: </Text>{user.firstName} {user.lastName}<br/>
                <Text strong>Email: </Text>{user.emailId}<br/>
                <Text strong>Current Role: </Text>{user.employee?.role || 'N/A'}
              </div>
            }
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          onValuesChange={handleFormValuesChange}
        >
          {/* Personal Information */}
          <Divider orientation="left">Personal Information</Divider>
          
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="firstName"
                label="First Name"
                rules={[{ required: true, message: 'Please enter first name' }]}
              >
                <Input placeholder="Enter first name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="lastName"
                label="Last Name"
                rules={[{ required: true, message: 'Please enter last name' }]}
              >
                <Input placeholder="Enter last name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="fullName"
                label="Full Name"
                rules={[{ required: true, message: 'Please enter full name' }]}
              >
                <Input placeholder="Enter full name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="emailId"
                label="Email Address"
                rules={[
                  { required: true, message: 'Please enter email' },
                  { type: 'email', message: 'Please enter a valid email' }
                ]}
              >
                <Input placeholder="Enter email address" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="phoneNo"
                label="Phone Number"
                rules={[{ required: true, message: 'Please enter phone number' }]}
              >
                <Input placeholder="Enter phone number" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="panNumber"
                label="Tax Identification Number (TIN)"
                rules={[{ required: true, message: 'Please enter TIN' }]}
              >
                <Input placeholder="Enter TIN" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="aadharNumber"
                label="National ID Number"
                rules={[{ required: true, message: 'Please enter National ID' }]}
              >
                <Input placeholder="Enter National ID" />
              </Form.Item>
            </Col>
          </Row>

          {/* Job Information */}
          <Divider orientation="left">Job Information</Divider>
          
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="role"
                label="Role"
                rules={[{ required: true, message: 'Please select role' }]}
              >
                <Select placeholder="Select role">
                  <Option value="Driver">Driver</Option>
                  <Option value="Helper">Helper</Option>
                  <Option value="Accountant">Accountant</Option>
                </Select>
              </Form.Item>
            </Col>

            <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => prevValues.role !== currentValues.role}>
              {({ getFieldValue }) =>
                getFieldValue('role') === 'Driver' ? (
                  <Col xs={24} sm={12} md={8}>
                    <Form.Item
                      name="licenseNumber"
                      label="License Number"
                      rules={[{ required: true, message: 'Please enter license number' }]}
                    >
                      <Input placeholder="Enter license number" />
                    </Form.Item>
                  </Col>
                ) : null
              }
            </Form.Item>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="status"
                label="Employment Status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select status">
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                  <Option value="On Leave">On Leave</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Address Information */}
          <Divider orientation="left">Address Information</Divider>
          
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="fullAddress"
                label="Full Address"
                rules={[{ required: true, message: 'Please enter address' }]}
              >
                <Input placeholder="Enter full address" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="state"
                label="State/Province"
                rules={[{ required: true, message: 'Please select state' }]}
              >
                <Select
                  placeholder="Select state"
                  onChange={handleStateChange}
                  showSearch
                  optionFilterProp="children"
                >
                  {states.map((state) => (
                    <Option key={state} value={state}>
                      {state}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="city"
                label="City/District"
                rules={[{ required: true, message: 'Please select city' }]}
              >
                <Select
                  placeholder="Select city"
                  disabled={!selectedState}
                  showSearch
                  optionFilterProp="children"
                >
                  {cities.map((city) => (
                    <Option key={city} value={city}>
                      {city}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="pinCode"
                label="Postal Code"
                rules={[{ required: true, message: 'Please enter postal code' }]}
              >
                <Input placeholder="Enter postal code" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="country"
                label="Country"
                rules={[{ required: true, message: 'Please select country' }]}
              >
                <Select
                  placeholder="Select country"
                  showSearch
                  optionFilterProp="children"
                >
                  {countries.map((country) => (
                    <Option key={country} value={country}>
                      {country}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Employment Details */}
          <Divider orientation="left">Employment Details</Divider>
          
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="licenseExpiryDate"
                label="License Expiry Date"
                rules={[{ required: true, message: 'Please select license expiry date' }]}
              >
                <DatePicker 
                  style={{ width: '100%' }} 
                  placeholder="Select license expiry date"
                  format="YYYY-MM-DD"
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="workStartDate"
                label="Work Start Date"
                rules={[{ required: true, message: 'Please select work start date' }]}
              >
                <DatePicker 
                  style={{ width: '100%' }} 
                  placeholder="Select work start date"
                  format="YYYY-MM-DD"
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="workEndDate"
                label="Work End Date"
              >
                <DatePicker 
                  style={{ width: '100%' }} 
                  placeholder="Select work end date (optional)"
                  format="YYYY-MM-DD"
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Banking Details */}
          <Divider orientation="left">Banking Details</Divider>
          
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="accountNumber"
                label="Bank Account Number"
                rules={[{ required: true, message: 'Please enter account number' }]}
              >
                <Input placeholder="Enter bank account number" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="ifscNumber"
                label="Bank Routing Number (IFSC)"
                rules={[{ required: true, message: 'Please enter IFSC number' }]}
              >
                <Input placeholder="Enter IFSC/routing number" />
              </Form.Item>
            </Col>
          </Row>

          {/* Comments */}
          <Divider orientation="left">Additional Information</Divider>
          
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="comments"
                label="Comments"
              >
                <TextArea 
                  rows={4} 
                  placeholder="Enter additional comments or notes about the employee"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ textAlign: 'center', marginTop: '32px', marginBottom: 0 }}>
            <Space size="middle">
              <Button onClick={goBack} size="large">
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                size="large"
                loading={loading}
                icon={<SaveOutlined />}
              >
                {loading ? 'Updating Employee...' : 'Update Employee'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default UpdateEmployeeDetailPage;
