import React, { useEffect, useState, useRef } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Link } from "react-router-dom";
import { FaEye, FaEdit } from "react-icons/fa";
import { change_password_vendor, vendor_graph_revenue } from "../../redux/slice/vendorSlice.js"
import { useFormik } from "formik";
import { toastError, toastSuccess } from "../../utils/vendor_validation_schema/toastUtils.js";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  BarElement,
} from "chart.js";
ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend, BarElement);
import { Line, Bar } from 'react-chartjs-2';

import {
  Modal,
  Card,
  Button,
  Table,
  InputGroup,
  Form,
  Row,
} from "react-bootstrap";
import { get_all_dashboard_api } from "../../redux/slice/vendorSlice.js";
import { booking_list_data } from "../../redux/slice/bookingSlice.js";
import { useAuth } from "../../hooks/authController.jsx";
import { faL } from "@fortawesome/free-solid-svg-icons";
import { useDispatch, useSelector } from "react-redux";

const Dashboard_Vendor = () => {
  const [year, setYear] = useState(new Date().getFullYear());
  const [revenueChartData, setRevenueChartData] = useState({});
  const [bookingChartData, setBookingChartData] = useState({});
  const dispatch = useDispatch();
  const [show, setShow] = useState(false);
  const [profileData, setProfileData] = useState([]);
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState(false);
  const [isToggled, setIsToggled] = useState(false);
  const toggleSidebar = () => setIsToggled((prev) => !prev);

  // modal
  const [showFirstModal, setShowFirstModal] = useState(false);
  const [showSecondModal, setShowSecondModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [activeTab, setActiveTab] = useState("Week");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(1);

  // Get vendor graph data from Redux store
  const { vendorGraphLoading, vendorGraphData, vendorGraphError } = useSelector((state) => state.vendor);

  useEffect(() => {
    if (user?.email) {
      if (user.is_password_reset === true) {
        setShowFirstModal(false);
      } else {
        setShowFirstModal(true);
      }
    }
  }, [user?.email, user?.is_password_reset]);

  const handleReset = () => {
    if (password && password === confirmPassword) {
      setShowFirstModal(false);
      setShowSecondModal(true);
    } else {
      alert("Passwords do not match!");
    }
  };

  const statusStyles = {
    Pending: {
      backgroundColor: "#D9E9FF",
      color: "#1A4079",
      padding: "4px 10px",
      width: "90px",
      borderRadius: "8px",
      textAlign: "center",
      fontSize: "12px",
      fontWeight: "600",
      display: "inline-block",
    },
    Approved: {
      backgroundColor: "#E3FFDE",
      color: "#075C11",
      padding: "4px 10px",
      width: "90px",
      borderRadius: "8px",
      textAlign: "center",
      fontSize: "12px",
      fontWeight: "600",
      display: "inline-block",
    },
    Declined: {
      backgroundColor: "#FFE6E6",
      color: "#5C0707",
      padding: "4px 10px",
      width: "90px",
      borderRadius: "8px",
      textAlign: "center",
      fontSize: "12px",
      fontWeight: "600",
      display: "inline-block",
    },
    Rescheduled: {
      backgroundColor: "#D9E9FF",
      color: "#1A4079",
      padding: "4px 10px",
      width: "100px",
      borderRadius: "8px",
      textAlign: "center",
      fontSize: "12px",
      fontWeight: "600",
      display: "inline-block",
    },
  };

  const [progress, setProgress] = useState(0);
  const targetProgress = 0;

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      if (current >= targetProgress) {
        clearInterval(interval);
      } else {
        current += 1;
        setProgress(current);
      }
    }, 10);
  }, []);

  const angle = progress * 3.6;
  
  useEffect(() => {
    if (!user) return;

    fetch_profile_data();
    fetchBookings();

    const alreadyShown = sessionStorage.getItem("statusModalShown");
    if (!alreadyShown) {
      setShow(true);
      sessionStorage.setItem("statusModalShown", "true");
    }
  }, [user]);

  const fetch_profile_data = async () => {
    if (!user) return;
    try {
      const payload = { vendor_id: user?.vendor_id };
      const response = await dispatch(get_all_dashboard_api(payload));
      const { statusCode, data } = response.payload;

      if (statusCode === 201) {
        setProfileData(data);
      } else {
        setError("Failed to fetch profile data");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const payload = {
        vendor_id: user?.vendor_id,
        limit: 5,
        page: currentPage,
      };
      const response = await dispatch(booking_list_data(payload)).unwrap();
      const { statusCode } = response;

      if (statusCode === 201) {
        setBookings(response.data);
        if (currentPage !== response.currentPage) {
          setCurrentPage(response.currentPage);
        }
        setTotalPages(response.totalPages);
        setLimit(response.limit);
      } else {
        setError("Failed to fetch bookings data");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [currentPage]);

  // Fetch vendor graph data
  useEffect(() => {
    if (!user?.vendor_id) return;

    const fetchVendorGraphData = async () => {
      try {
        await dispatch(vendor_graph_revenue({ vendor_id: user.vendor_id })).unwrap();
      } catch (error) {
        console.error("Failed to fetch vendor graph data:", error);
      }
    };

    fetchVendorGraphData();
  }, [user?.vendor_id, dispatch]);

  // Enhanced tooltip configuration with detailed information
  const customTooltip = {
    enabled: true,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    titleColor: '#fff',
    bodyColor: '#fff',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    cornerRadius: 6,
    displayColors: false,
    padding: 10,
    usePointStyle: false,
    callbacks: {
      title: function(tooltipItems) {
        const dataIndex = tooltipItems[0].dataIndex;
        const originalData = tooltipItems[0].dataset.chart.data.originalData;
        if (originalData && originalData[dataIndex]) {
          const dayData = originalData[dataIndex];
          return `${dayData.day_name} (${dayData.formatted_date || dayData.date})`;
        }
        return tooltipItems[0].label;
      },
      label: function(context) {
        const label = context.dataset.label || '';
        const value = context.parsed.y;
        const dataIndex = context.dataIndex;
        const originalData = context.dataset.chart.data.originalData;
        const dayData = originalData && originalData[dataIndex];
        
        if (label === 'Revenue') {
          const bookings = dayData ? dayData.booking_count : 0;
          return [
            `Revenue: ₹${value.toLocaleString()}`,
            `Bookings: ${bookings}`
          ];
        } else if (label === 'Bookings') {
          const revenue = dayData ? dayData.total_revenue : 0;
          return [
            `Bookings: ${Math.round(value)}`,
            `Revenue: ₹${revenue.toLocaleString()}`
          ];
        }
        return `${value}`;
      },
      labelTextColor: function(context) {
        return '#fff';
      }
    }
  };

  // Bar chart options with reduced height
  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: customTooltip,
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          callback: function(value) {
            return '₹' + value.toLocaleString();
          },
          font: {
            size: 9,
          },
          padding: 5,
          maxTicksLimit: 5,
        },
        border: {
          display: false,
        },
        // Reduce the height by limiting the scale
        suggestedMax: function(context) {
          const maxValue = Math.max(...context.chart.data.datasets[0].data);
          return maxValue > 0 ? maxValue * 1.2 : 1000; // Add some padding but limit growth
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 8,
            weight: 'bold'
          },
          padding: 3,
          maxRotation: 0,
          minRotation: 0,
        },
        border: {
          display: false,
        },
        // Reduce bar thickness for smaller height
        barThickness: 10,
        maxBarThickness: 13,
      },
    },
    interaction: {
      intersect: true,
      mode: 'nearest',
    },
    animation: {
      duration: 1000,
      easing: 'easeOutQuart'
    },
    // Reduce the overall chart area
    layout: {
      padding: {
        top: 10,
        bottom: 10
      }
    }
  };

  // Line chart options with reduced height
  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: customTooltip,
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          callback: function(value) {
            return Math.round(value);
          },
          font: {
            size: 9,
          },
          padding: 5,
          maxTicksLimit: 5,
          stepSize: 1
        },
        border: {
          display: false,
        },
        // Reduce the height by limiting the scale
        suggestedMax: function(context) {
          const maxValue = Math.max(...context.chart.data.datasets[0].data);
          return maxValue > 0 ? maxValue + 2 : 5; // Add some padding but limit growth
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 8,
            weight: 'bold'
          },
          padding: 3,
          maxRotation: 0,
          minRotation: 0,
        },
        border: {
          display: false,
        }
      },
    },
    interaction: {
      intersect: true,
      mode: 'nearest',
    },
    elements: {
      line: {
        tension: 0.4
      },
      point: {
        hoverRadius: 6,
        radius: 3 // Smaller points for reduced height
      }
    },
    // Reduce the overall chart area
    layout: {
      padding: {
        top: 10,
        bottom: 10
      }
    }
  };

  // Process graph data when vendorGraphData changes - UPDATED TO SHOW ALL DAYS
  useEffect(() => {
    if (vendorGraphData?.data) {
      const graphData = vendorGraphData.data;
      
      // Define all days in order from Monday to Sunday
      const allDays = [
        { day_name: 'Monday', total_revenue: 0, booking_count: 0, date: '', formatted_date: '' },
        { day_name: 'Tuesday', total_revenue: 0, booking_count: 0, date: '', formatted_date: '' },
        { day_name: 'Wednesday', total_revenue: 0, booking_count: 0, date: '', formatted_date: '' },
        { day_name: 'Thursday', total_revenue: 0, booking_count: 0, date: '', formatted_date: '' },
        { day_name: 'Friday', total_revenue: 0, booking_count: 0, date: '', formatted_date: '' },
        { day_name: 'Saturday', total_revenue: 0, booking_count: 0, date: '', formatted_date: '' },
        { day_name: 'Sunday', total_revenue: 0, booking_count: 0, date: '', formatted_date: '' }
      ];
      
      // Merge existing data with all days structure
      const completeData = allDays.map(day => {
        const existingDay = graphData.find(item => 
          item.day_name.toLowerCase() === day.day_name.toLowerCase()
        );
        return existingDay || day;
      });

      // Prepare labels (day names)
      const labels = completeData.map(item => item.day_name);
      
      // Store original data for tooltips
      const originalData = completeData;

      // Revenue chart data - Bar chart with clean styling
      const revenueData = {
        labels: labels,
        datasets: [
          {
            label: "Revenue",
            data: completeData.map(item => item.total_revenue),
            backgroundColor: "#070759", // Single color for all bars
            borderColor: "#0c0c9bff",
            borderWidth: 1,
            borderRadius: 6,
            borderSkipped: false,
            barPercentage: 0.5,
            categoryPercentage: 0.6,
          },
        ],
      };

      // Booking count chart data - Clean line styling
      const bookingData = {
        labels: labels,
        datasets: [
          {
            label: "Bookings",
            data: completeData.map(item => Math.round(item.booking_count)),
            borderColor: "#FF0000",
            backgroundColor: "rgba(184, 89, 97, 0.1)",
            fill: false,
            tension: 0.4,
            borderWidth: 3,
            pointBackgroundColor: "#bb2e2eff",
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ],
      };

      setRevenueChartData({...revenueData, originalData});
      setBookingChartData({...bookingData, originalData});
    }
  }, [vendorGraphData]);

  const { isResetPasswordLoading } = useSelector((state) => state.vendor)

  const create_new_password_formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      email: user?.email || "",
      newPassword: "",
      confirmPassword: ""
    },

    onSubmit: async (values) => {
      const { email, newPassword, confirmPassword } = values;

      if (newPassword !== confirmPassword) {
        toastError("Passwords do not match");
        return;
      }

      const data = { email, newPassword, confirmPassword };

      try {
        const response = await dispatch(change_password_vendor(data));
        console.log(response, "response");

        if (response.payload.statusCode === 201) {
          setShowFirstModal(false);
          setShowSecondModal(true);
          create_new_password_formik.resetForm();
        } else if (response.statusCode === 423) {
          toastError(response.message || "Something went wrong");
          nextStep();
          setSeconds(20);
          setCanResend(false);
        } else {
          toastError(response.message || "Password update failed");
        }
      } catch (error) {
        console.error(error);
        toastError("Something went wrong. Please try again.");
      }
    },
  });

  const setNextPage = () => {
    setCurrentPage((prev) => (prev < totalPages ? prev + 1 : prev));
  };

  const setPrevPage = () => {
    setCurrentPage((prev) => (prev > 1 ? prev - 1 : prev));
  };

  return (
    <>
      <div className="dashboard">
        <Navbar
          toggleSidebar={toggleSidebar}
          user={{ name: "Guest" }}
          rewardPoint={0}
          handleLogout={() => { }}
        />
        <div id="wrapper" className={isToggled ? "toggled" : ""}>
          <Std_Sidebar isToggled={isToggled} />
          <div id="page-content-wrapper">
            <div className="container-fluid mt-5">
              <div className="row g-4 mb-4">
                <div className="col-md-3">
                  <Card
                    className="rounded-4 p-3"
                    style={{
                      backgroundColor: "#fafaff",
                      border: "2px solid #eaeaea",
                    }}
                  >
                    <div className="d-flex align-items-center mb-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                          width: 40,
                          height: 40,
                          backgroundColor: "#e6eafd",
                        }}
                      >
                        <img
                          src="/images/icon/total_booking.png"
                          alt=""
                          style={{ width: "20px" }}
                        />
                      </div>
                      <h5 className="fw-bold small ms-3 mb-0">
                        Total Bookings
                      </h5>
                    </div>

                    <h3 className="fw-bold">{profileData[0]?.count}</h3>
                  </Card>
                </div>
                <div className="col-md-3">
                  <Card
                    className="rounded-4 p-3"
                    style={{
                      backgroundColor: "#fafaff",
                      border: "2px solid #eaeaea",
                    }}
                  >
                    <div className="d-flex align-items-center mb-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                          width: 40,
                          height: 40,
                          backgroundColor: "#e1f0ed",
                        }}
                      >
                        <img
                          src="/images/icon/approved_booking.png"
                          alt=""
                          style={{ width: "20px" }}
                        />
                      </div>
                      <h5 className="fw-bold small ms-3 mb-0">
                        Approved Booking
                      </h5>
                    </div>

                    <h3 className="fw-bold">{profileData[1]?.count}</h3>
                  </Card>
                </div>
                <div className="col-md-3">
                  <Card
                    className="rounded-4 p-3"
                    style={{
                      backgroundColor: "#fafaff",
                      border: "2px solid #eaeaea",
                    }}
                  >
                    <div className="d-flex align-items-center mb-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                          width: 40,
                          height: 40,
                          backgroundColor: "#f7e2e7",
                        }}
                      >
                        <img
                          src="/images/icon/pending_booking.png"
                          alt=""
                          style={{ width: "20px" }}
                        />
                      </div>
                      <h5 className="fw-bold small ms-3 mb-0">
                        Pending Bookings
                      </h5>
                    </div>

                    <h3 className="fw-bold">{profileData[2]?.count}</h3>
                  </Card>
                </div>
                <div className="col-md-3">
                  <Card
                    className="rounded-4 p-3"
                    style={{
                      backgroundColor: "#fafaff",
                      border: "2px solid #eaeaea",
                    }}
                  >
                    <div className="d-flex align-items-center mb-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                          width: 40,
                          height: 40,
                          backgroundColor: "#f9f3e6",
                        }}
                      >
                        <img
                          src="/images/icon/coin.png"
                          alt=""
                          style={{ width: "20px" }}
                        />
                      </div>
                      <h5 className="fw-bold small ms-3 mb-0">Total Revenue</h5>
                    </div>

                    <h3 className="fw-bold">{profileData[3]?.count || "₹0.00"}</h3>
                  </Card>
                </div>
              </div>

              <div className="row g-4 mb-4">
                {/* Revenue Chart - Bar Graph with reduced height */}
                <div className="col-md-6">
                  <div className="card p-3 rounded-4" style={{
                    backgroundColor: "#fafaff",
                    border: "2px solid #eaeaea",
                  }}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <p className="fw-bold mb-0">Revenue (This Week)</p>
                      {vendorGraphData?.period && (
                        <small className="text-muted">
                          {vendorGraphData.period.week_range}
                        </small>
                      )}
                    </div>

                    {vendorGraphLoading ? (
                      <div className="text-center py-4" style={{ height: "180px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </div>
                    ) : vendorGraphError ? (
                      <div className="text-center py-4" style={{ height: "180px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <p className="text-danger">{vendorGraphError}</p>
                      </div>
                    ) : revenueChartData?.datasets?.length ? (
                      <div className="chart-container" style={{ height: "180px" }}>
                        <Bar
                          data={revenueChartData}
                          options={barChartOptions}
                        />
                      </div>
                    ) : (
                      <div className="text-center py-4" style={{ height: "180px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <p className="text-muted">No revenue data available for this week</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bookings Chart - Line Graph with reduced height */}
                <div className="col-md-6">
                  <div className="card p-3 rounded-4" style={{
                    backgroundColor: "#fafaff",
                    border: "2px solid #eaeaea",
                  }}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <p className="fw-bold mb-0">Bookings (This Week)</p>
                      {vendorGraphData?.period && (
                        <small className="text-muted">
                          {vendorGraphData.period.week_range}
                        </small>
                      )}
                    </div>

                    {vendorGraphLoading ? (
                      <div className="text-center py-4" style={{ height: "180px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </div>
                    ) : vendorGraphError ? (
                      <div className="text-center py-4" style={{ height: "180px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <p className="text-danger">{vendorGraphError}</p>
                      </div>
                    ) : bookingChartData?.datasets?.length ? (
                      <div className="chart-container" style={{ height: "180px" }}>
                        <Line
                          data={bookingChartData}
                          options={lineChartOptions}
                        />
                      </div>
                    ) : (
                      <div className="text-center py-4" style={{ height: "180px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <p className="text-muted">No booking data available for this week</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bookings Details Table */}
              <Card
                className="rounded-4"
                style={{
                  backgroundColor: "#fafaff",
                  border: "2px solid #eaeaea",
                }}
              >
                <div className="px-3 py-3 d-flex justify-content-between align-items-center">
                  <p 
                    className="fw-bold small mb-0"
                    style={{ color: "#192e8a" }}
                  >
                    Bookings Details
                  </p>
                  <Link to="/vendor/bookings" className="btn fw-semibold btn-custom small py-2" style={{fontSize:'13px'}}>
                    View More
                  </Link>
                </div>

                <div className="table-responsive rounded-bottom-4">
                  <table className="table table-striped mb-0">
                    <thead style={{ backgroundColor: "#f2f3fe" }}>
                      <tr>
                        <th className="small fw-bold">S.No</th>
                        <th className="small fw-bold">Date</th>
                        <th className="small fw-bold">Student name</th>
                        <th className="small fw-bold">Category</th>
                        <th className="small fw-bold">Sub Category</th>
                        <th className="small fw-bold">Slot</th>
                        <th className="small fw-bold text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="text-center py-4">
                            <h6 className="text-muted">Bookings Not Received</h6>
                            <p className="text-secondary">You haven't received any bookings yet. Stay tuned!</p>
                          </td>
                        </tr>
                      ) : (
                        bookings.map((b, i) => (
                          <tr key={i}>
                            <td className="px-3">
                              {(currentPage - 1) * limit + i + 1}
                            </td>
                            <td className="px-3">{b.booking_date}</td>
                            <td className="px-3">{b.user_name}</td>
                            <td className="px-3">{b.category_name}</td>
                            <td className="px-3">{b.subcategory_name}</td>
                            <td className="px-3">{b.slot_time}</td>
                            <td className="ps-5">
                              <span style={statusStyles[b.booking_status]}>
                                {b.booking_status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>

            </div>
          </div>
        </div>

        {/* Modals */}
        <Modal show={showFirstModal} centered backdrop="static">
          <Modal.Body className="p-5">
            <div className="text-center">
              <img
                src="\images\logo\logo.png"
                alt="logo"
                className="mb-3 logo"
              />
            </div>
            <h6 className="fw-bold" style={{ color: "#070759" }}>
              Create a New Password
            </h6>
            <p className="small fw-semibold text-muted mb-2">
              Set a secure password to protect your account.
            </p>

            <form onSubmit={create_new_password_formik.handleSubmit}>
              <InputGroup className="mb-3 mt-4">
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter New Password"
                  name="newPassword"
                  value={create_new_password_formik.values.newPassword}
                  onChange={create_new_password_formik.handleChange}
                  onBlur={create_new_password_formik.handleBlur}
                  isInvalid={
                    create_new_password_formik.touched.newPassword &&
                    !!create_new_password_formik.errors.newPassword
                  }
                />
                <button
                  type="button"
                  style={{
                    color: "#070759",
                    backgroundColor: "#fff",
                    borderTopRightRadius: "8px",
                    borderBottomRightRadius: "8px",
                    border: "1px solid #070759",
                    padding: "10px",
                  }}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "👁️" : "🙈"}
                </button>
                <Form.Control.Feedback type="invalid">
                  {create_new_password_formik.errors.newPassword}
                </Form.Control.Feedback>
              </InputGroup>

              <InputGroup className="mb-4">
                <Form.Control
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm New Password"
                  name="confirmPassword"
                  value={create_new_password_formik.values.confirmPassword}
                  onChange={create_new_password_formik.handleChange}
                  onBlur={create_new_password_formik.handleBlur}
                  isInvalid={
                    create_new_password_formik.touched.confirmPassword &&
                    !!create_new_password_formik.errors.confirmPassword
                  }
                />
                <button
                  type="button"
                  style={{
                    color: "#000039ff",
                    backgroundColor: "#fff",
                    borderTopRightRadius: "8px",
                    borderBottomRightRadius: "8px",
                    border: "1px solid #272735ff",
                    padding: "10px",
                  }}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? "👁️" : "🙈"}
                </button>
                <Form.Control.Feedback type="invalid">
                  {create_new_password_formik.errors.confirmPassword}
                </Form.Control.Feedback>
              </InputGroup>

              <Button
                className="w-100 fw-bold"
                type="submit"
                style={{
                  padding: "13px 0",
                  width: "120px",
                  backgroundColor: "#06103B",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
                disabled={isResetPasswordLoading}
              >
                {isResetPasswordLoading ? "Loading..." : "Reset Password"}
              </Button>
            </form>
          </Modal.Body>
        </Modal>

        <Modal show={showSecondModal} centered backdrop="static">
          <Modal.Body className="text-center p-5">
            <div className="text-center">
              <img
                src="\images\logo\logo.png"
                alt="logo"
                className="mb-3 logo"
              />
            </div>
            <h6 className="fw-bold" style={{ color: "#070759" }}>
              Reset Password
            </h6>
            <div className="my-3">
              <div
                className="rounded-circle bg-light mx-auto d-flex align-items-center justify-content-center"
                style={{ width: 50, height: 50 }}
              >
                <img
                  src="/images/reset_success.png"
                  alt=""
                  className="logo"
                />
              </div>
              <p className="mt-3 mb-4 small fw-semibold text-muted">
                Your password has been successfully reset.
              </p>
            </div>
            <Button
              className="w-100 fw-bold"
              onClick={() => setShowSecondModal(false)}
              style={{
                padding: "13px 0",
                width: "120px",
                backgroundColor: "#06103B",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              Continue
            </Button>
          </Modal.Body>
        </Modal>
      </div>

      <style>{`
        .table-striped tbody tr:nth-of-type(odd) {
          background-color: #e8e8fe !important;
        }

        .status-completed {
          color: #075C11;
          width: 90px;
          font-size: 12px;
          background-color: #E3FFDE;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 5px;
          display: inline-block;
          text-align: center;
        }

        .status-pending {
          color: #1A4079;
          width: 90px;
          background-color: #D9E9FF;
          font-size: 12px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 5px;
          display: inline-block;
          text-align: center;
        }
      `}</style>
    </>
  );
};

export default Dashboard_Vendor;