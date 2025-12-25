import React, { useEffect, useState, useRef } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { Button, Modal, Form, Row, Col, InputGroup } from "react-bootstrap";
import {
  get_all_dashboard_api,
  vendor_shop_open_close_api,
} from "../../redux/slice/vendorSlice.js";
import { useDispatch, useSelector } from "react-redux";
import { booking_list_data } from "../../redux/slice/bookingSlice.js";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/authController.jsx";
import { FaSpinner } from "react-icons/fa";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const Vendor_Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [isToggled, setIsToggled] = useState(false);
  const toggleSidebar = () => setIsToggled((prev) => !prev);

  const [profileData, setProfileData] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [show, setShow] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [shopStatus, setShopStatus] = useState(false); // for toggle
  const hasShownModal = useRef(false);
  const [hasHandledModal, setHasHandledModal] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.shop_time) {
      setShow(false);
    } else {
      setShow(true);
    }
  }, [user]);

  useEffect(() => {
    if (!user || hasHandledModal) return; // prevent re-run
    fetch_profile_data();
    fetchBookings();
  }, [user, hasHandledModal]);

  const handleClose = () => setShow(false);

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
      const payload = { vendor_id: user?.vendor_id };
      const response = await dispatch(booking_list_data(payload)).unwrap();
      const { statusCode } = response;

      if (statusCode === 201) {
        setBookings(response.data);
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

  const handleYesClick = () => {
    if (!user) return;
    setIsLoading(true);
    const payload = {
      vendor_id: user.vendor_id,
      shop_time: 1,
    };

    dispatch(vendor_shop_open_close_api(payload))
      .then((response) => {
        const { payload } = response;
        if (payload && payload.statusCode === 201) {
          setShopStatus(payload.data?.shop_time ?? true);
          setShow(false);
          setHasHandledModal(true); // ✅ prevent re-show
          // refreshUser();
        } else {
          // console.error("Failed to update shop status:", response);
        }
        setIsLoading(false);
      })
      .catch((error) => {
        // console.error("Error updating shop status:", error);
        setIsLoading(false);
      });
  };

  const { logout } = useAuth();

  // Reference to store the modal instance
  const [logoutModalInstance, setLogoutModalInstance] = useState(null);

  const handleNoClick = () => {
    logout(); // Logout immediately
    // Redirect to login page
    navigate("/vendor/login");
  };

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

  // modal
  const [showFirstModal, setShowFirstModal] = useState(false);
  const [showSecondModal, setShowSecondModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    // Open the first modal when page loads
    setShowFirstModal(true);
  }, []);

  const handleReset = () => {
    if (password && password === confirmPassword) {
      setShowFirstModal(false);
      setShowSecondModal(true);
    } else {
      alert("Passwords do not match!");
    }
  };

  return (
    <>
      <div className="dashboard">
        <Navbar
          toggleSidebar={toggleSidebar}
          user={{ name: "Guest" }}
          rewardPoint={0}
          handleLogout={() => {}}
        />
        <div id="wrapper" className={isToggled ? "toggled" : ""}>
          <Std_Sidebar isToggled={isToggled} />
          <div id="page-content-wrapper">
            <div className="container-fluid mt-5">
              {/* Top Metrics */}
              <div className="row g-3 mb-4">
                {profileData.map((item, i) => {
                  // If item.label is "Declined", attach the rupee icon
                  const isDeclined = item.label?.toLowerCase() === "declined";

                  return (
                    <div className="col-12 col-md-4" key={i}>
                      <div className="card text-center shadow-sm py-4 border-0 bg-light">
                        <div className="d-flex justify-content-evenly align-items-center mb-3">
                          <div
                            className="px-4 py-3"
                            style={{
                              backgroundColor: item.bg || "#1B50DD",
                              borderRadius: "10%",
                            }}
                          >
                            <i
                              className={`fa-solid ${
                                isDeclined
                                  ? "fa-indian-rupee-sign"
                                  : item.icon || "fa-book"
                              } fs-4`}
                              style={{ color: "#fff" }}
                            ></i>
                          </div>
                          <div>
                            <h3 className="fw-bold">
                              {item.value || item.count}
                            </h3>
                            <p className="text-muted mb-0">{item.label}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Table + Stats Donuts */}
              <div className="row g-4">
                {/* Bookings Table */}
                <div className="col-lg-9">
                  <div className="card shadow-sm border-0">
                    <div className="card-header d-flex justify-content-between align-items-center p-2">
                      <p className="fw-semibold mb-0">Bookings</p>
                      <span
                        className="small text-center text-decoration-none"
                        style={{
                          padding: "7px 20px",
                          backgroundColor: "#06103B",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          fontSize: "14px",
                          fontWeight: "500",
                          cursor: "pointer",
                        }}
                        onClick={() => navigate("/vendor/bookings")}
                      >
                        View All
                      </span>
                      {/* <a href="#" className="small text-dark text-decoration-none">View All</a> */}
                    </div>
                    <div className="card-body p-0">
                      <div className="table-responsive">
                        <table className="table table-striped mb-0 text-center">
                          <thead className="table-light">
                            <tr className="small">
                              <th>S.No</th>
                              <th>Name</th>
                              <th>Date</th>
                              <th>Slot</th>
                              <th>Category</th>
                              <th>Payment</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          {loading ? (
                            <tr>
                              <td colSpan="7">
                                <div
                                  className="d-flex justify-content-center align-items-center"
                                  style={{ minHeight: "300px" }}
                                >
                                  <div className="text-center">
                                    <FaSpinner
                                      className="fa-spin"
                                      style={{ fontSize: "2rem" }}
                                    />
                                    <p className="mt-3">Loading Bookings...</p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : bookings && bookings.length > 0 ? (
                            bookings.slice(0, 7).map((item, idx) => (
                              <tr key={idx} style={{ background: "#f9f9ff" }}>
                                <td className="p-2">{idx + 1}</td>
                                <td className="p-2">
                                  {item.user_name || "--"}
                                </td>
                                <td className="p-2">{item.booking_date}</td>
                                <td className="p-2">{item.slot_time}</td>
                                <td className="p-2">{item.category_name}</td>
                                <td className="p-2">{item.payment_status}</td>
                                <td className="p-2">
                                  {item.booking_status === "Approved" ? (
                                    <span
                                      className="badge text-success py-2"
                                      style={{
                                        backgroundColor: "#E3FFDE",
                                        width: "80px",
                                      }}
                                    >
                                      Approved
                                    </span>
                                  ) : item.booking_status === "Rescheduled" ? (
                                    <span
                                      className="badge text-primary py-2"
                                      style={{
                                        backgroundColor: "#D9E9FF",
                                        width: "80px",
                                      }}
                                    >
                                      Rescheduled
                                    </span>
                                  ) : item.booking_status === "Declined" ? (
                                    <span
                                      className="badge text-danger py-2"
                                      style={{
                                        backgroundColor: "#FFE6E6",
                                        width: "80px",
                                      }}
                                    >
                                      Declined
                                    </span>
                                  ) : item.booking_status === "Pending" ? (
                                    <span
                                      className="badge text-primary py-2"
                                      style={{
                                        backgroundColor: "#D9E9FF",
                                        width: "80px",
                                      }}
                                    >
                                      Pending
                                    </span>
                                  ) : (
                                    "--"
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            !loading && (
                              <tr>
                                <td colSpan="7">
                                  <div className="text-center py-5 text-muted">
                                    Still waiting for your first booking! 🚀
                                  </div>
                                </td>
                              </tr>
                            )
                          )}
                        </table>
                      </div>
                    </div>
                  </div>
                  {/* <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#exampleModal">
                    Launch demo modal
                  </button> */}
                </div>

                {/* Static Circle Progress Section */}
                <div className="col-lg-3">
                  <div className="card shadow-sm px-3 py-2 border-0 bg-light">
                    <div className="d-flex justify-content-between  mb-4">
                      <p className="fw-semibold text-dark mb-0 small">
                        Revenue Details
                      </p>
                      <p className="d-flex align-items-center">
                        {/* <span className="me-2 small">Nov/2024</span> */}
                        <i className="fa-solid fa-calendar-days"></i>
                      </p>
                    </div>
                    {[
                      {
                        title: "Total Revenue",
                        value: 80,
                        color: "#f44336",
                        amount: "$8,210.00",
                        percent: "3.96%",
                      },
                      {
                        title: "Total Expenses",
                        value: 49,
                        color: "#2196f3",
                        amount: "$5,220.00",
                        percent: "9.64%",
                      },
                      {
                        title: "Total Profit",
                        value: 52,
                        color: "#4caf50",
                        amount: "$8,192.00",
                        percent: "5.13%",
                      },
                    ].map((item, i) => (
                      <div className="mb-4" key={i}>
                        <div className="row">
                          <div className="col text-center">
                            <div className="position-relative me-3">
                              <svg width="60" height="60" viewBox="0 0 36 36">
                                <path
                                  fill="none"
                                  stroke="#eee"
                                  strokeWidth="3"
                                  d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <path
                                  fill="none"
                                  stroke={item.color}
                                  strokeWidth="3"
                                  strokeDasharray={`${item.value}, 100`}
                                  d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <text
                                  x="18"
                                  y="20.35"
                                  className="percentage"
                                  textAnchor="middle"
                                  fontSize="7"
                                  fill="#000"
                                >
                                  {item.value}%
                                </text>
                              </svg>
                            </div>
                          </div>
                          <div className="col">
                            <div style={{ textAlign: "left" }}>
                              <div className="fw-semibold text-muted small">
                                {item.title}
                              </div>
                              <div className="fw-semibold text-dark small">
                                {item.amount}
                              </div>
                              <div
                                className="text-success small fw-semibold"
                                style={{ backgroundColor: "transparent" }}
                              >
                                <i className="fa-solid fa-arrow-up-right-from-square me-1"></i>{" "}
                                {item.percent}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* First Modal */}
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

              <InputGroup className="mb-3 mt-4">
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter New Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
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
                  {showPassword ? "👁️" :  "🙈"}
                </button>
              </InputGroup>
              <InputGroup className="mb-4">
                <Form.Control
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  style={{
                    color: "#070759",
                    backgroundColor: "#fff",
                    borderTopRightRadius: "8px",
                    borderBottomRightRadius: "8px",
                    border: "1px solid #272735ff",
                    padding: "10px",
                  }}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? "👁️" :  "🙈"}
               
                </button>
              </InputGroup>

              <Button
                className="w-100 fw-bold"
                onClick={handleReset}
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
                Reset Password
              </Button>

              <div className="d-flex justify-content-center gap-3 mt-5 small text-muted">
                <span
                  className="small fw-semibold"
                  style={{ cursor: "pointer" }}
                >
                  Customer Support
                </span>
                <span
                  className="small fw-semibold"
                  style={{ cursor: "pointer" }}
                >
                  Terms of Service
                </span>
              </div>
            </Modal.Body>
          </Modal>

          {/* Second Modal */}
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
                  Your password has been successfully reset. <br /> Click below
                  to login again.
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
              <div className="d-flex justify-content-center gap-3 mt-5 small text-muted">
                <span
                  className="small fw-semibold"
                  style={{ cursor: "pointer" }}
                >
                  Customer Support
                </span>
                <span
                  className="small fw-semibold"
                  style={{ cursor: "pointer" }}
                >
                  Terms of Service
                </span>
              </div>
            </Modal.Body>
          </Modal>
        </div>
      </div>
      {/* <Modal show={show} onHide={handleClose} centered> */}
      {/* <Modal show={show}  onHide={() => setShowModal(false)} centered> */}
      {/* <Modal.Header closeButton>   */}
      {/* <Modal.Header >  
          <Modal.Title className="d-flex justify-content-center w-100">
            <img src="/logo/logo.png" alt="" style={{ width: '150px' }} />
          </Modal.Title>
        </Modal.Header> */}

      {/* <Modal.Body className="py-3">
          <p className="text-center fw-semibold fs-6" style={{ color: '#070759' }}>
            Would you like to activate your status?
          </p>

          <div className="d-flex justify-content-center align-items-center mt-4">
            <div
              className="d-inline-flex align-items-center rounded px-3 py-1"
              style={{ backgroundColor: '#ffe5b4', color: '#f28c28' }}
            >
              <div
                className="d-flex justify-content-center align-items-center rounded-circle me-2"
                style={{
                  width: '15px',
                  height: '15px',
                  backgroundColor: '#f28c28',
                  color: 'white',

                }}
              >
                !
              </div>
              <span className="fw-medium small">
                By clicking 'YES', your status will go live
              </span>
            </div>
          </div>
        </Modal.Body> */}

      {/* <Modal.Footer className="justify-content-center">
          <Button onClick={handleYesClick} className="btn btn-custom px-5" style={{ fontSize: '12px' }}>
            Yes
          </Button>
          <Button onClick={handleNoClick} className="btn btn-light px-5" style={{ fontSize: '12px', border: '1px solid #170645' }}>
            No
          </Button>

        </Modal.Footer> */}
      {/* </Modal> */}
    </>
  );
};

export default Vendor_Dashboard;
