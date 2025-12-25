import React, { useEffect, useRef, useState } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import {
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaSpinner,
} from "react-icons/fa";
import { booking_list_data } from "../../redux/slice/bookingSlice.js";
import {
  vendor_approved_slot_api,
  vendor_approved_slot_booking,
} from "../../redux/slice/vendorSlice.js";
import { useDispatch } from "react-redux";
import { useAuth } from "../../hooks/authController.jsx";
import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import {
  toastError,
  toastSuccess,
} from "../../utils/vendor_validation_schema/toasters.js";
import Pagination from "../../components/pagination.jsx";
import { get_decline_reason } from "../../api_services/apiConfig.js";

const Vendor_Bookings = () => {
  const [isToggled, setIsToggled] = useState(false);
  const toggleSidebar = () => setIsToggled((prev) => !prev);
  const dispatch = useDispatch();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const [limit, setLimit] = useState(10);
  // const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [tempSearch, setTempSearch] = useState("");
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState([]);
  const [cout, setCount] = useState(1);
  const [detailviewModal, setdetailviewModal] = useState(false);
  const [editviewModal, seteditviewModal] = useState(false);
  const [otpInputs, setOtpInputs] = useState(["", "", "", ""]);
  const inputRefs = useRef([]);
  const [declineReason, setDeclineReason] = useState([]);
  const [selectedReason, setSelectedReason] = useState("");

  const handleClose = () => setdetailviewModal(false);

  const handleEditModalClose = () => seteditviewModal(false);

  // Add a state to track loading status
  const [isProcessing, setIsProcessing] = useState(false);
  const [is_del_btn_Processing, set_is_del_btn_Processing] = useState(false);
  const [is_reschudel_Processing, set_is_reschudel_Processing] =
    useState(false);
  // loader component - centered with full width
  const Loader = () => (
    <div
      className="w-100 d-flex justify-content-center align-items-center"
      style={{ minHeight: "300px" }}
    >
      <div className="text-center py-5">
        <FaSpinner className="fa-spin" style={{ fontSize: "2rem" }} />
        <p className="mt-3">Loading Bookings...</p>
      </div>
    </div>
  );

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // allow only digits

    const newOtp = [...otpInputs];
    newOtp[index] = value;
    setOtpInputs(newOtp);

    // Auto focus to next
    if (value && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleGetDeclineReason = async () => {
    const formData = new FormData();
    formData.append("id", "68aaf130724364ea3a6de009");
    const response = await get_decline_reason(formData);
    console.log("response", response);
    setDeclineReason(response.data || []);
  };

  // Fetch bookings data
  const fetchBookings = async () => {
    if (!user) return;
    try {
      const payload = {
        vendor_id: user?.vendor_id,
        limit: limit,
        search: search,
        page: page,
      };
      const response = await dispatch(booking_list_data(payload)).unwrap();
      // Using your actual API response structure
      const { statusCode, message, totalPages, currentPage, count } = response;

      if (statusCode === 201) {
        console.log("details", totalPages);
        setBookings(response.data);
        setTotalPages(totalPages);
        setTotalItems(count);
        setCount(count);
        setPage(currentPage);
      } else {
        setError("Failed to fetch bookings data");
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchBookings();
  }, [limit, search, user, page]);

  // Function to handle view details - this is what you'll call from your button
  const handleViewDetails = (item) => {
    setCurrentItem(item);
    setdetailviewModal(true);
  };

  const handleEditViewDetails = (item) => {
    setCurrentItem(item);
    seteditviewModal(true);
  };
  // edit
  const [show, setShow] = useState(false);

  const handleModalClose = () => setShow(false);
  const handleModalShow = () => setShow(true);

  // const  handleEditModalClose = () => editviewModal(false);
  const handleEditModalShow = () => editviewModal(true);

  // button's
  const [approveModal, setApproveModal] = useState(false);
  const [rescheduleModal, setRescheduleModal] = useState(false);
  const [declineModal, setDeclineModal] = useState(false);
  // search
  const handleSearchChange = (e) => {
    setTempSearch(e.target.value);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      setSearch(tempSearch);
    }
  };

  const handleFilterClick = () => {
    setSearch(tempSearch);
  };

  const resetSearch = () => {
    setTempSearch("");
    setSearch("");
  };

  const [reschedule_booking_id, set_reschedule_booking_id] = useState("");

  const set_re_schedule_booking_id = (booking_id) => {
    set_reschedule_booking_id(booking_id);
  };

  const [declined_booking_id, setDeclined] = useState("");

  // Function to get payment status text
  const getPaymentStatusText = (status) => {
    return status === 0 ? "Pending" : "Paid";
  };

  // Function to get payment status style
  const getPaymentStatusStyle = (status) => {
    return status === 0
      ? { backgroundColor: "#FEF9C3", color: "#854D0E" }
      : { backgroundColor: "#DCFCE7", color: "#166534" };
  };

  const setDeclined_model_id = (booking_id) => {
    setDeclined(booking_id);
  };

  const update_booking_status = async (bookingId, bookingStatus, action) => {
    // Validate parameters first
    if (!bookingId) {
      console.error("Missing booking ID");
      return { success: false, error: "Booking ID is required" };
    }
    if (action === "Approve") {
      setIsProcessing(true);
    }

    if (action === "Decline") {
      set_is_del_btn_Processing(true);
    }

    if (action === "Reschedule") {
      set_is_reschudel_Processing(true);
    }

    try {
      const payload = {
        booking_id: bookingId,
        booking_status: bookingStatus,
        cancel_reason: selectedReason,
      };

      const response = await dispatch(
        vendor_approved_slot_api(payload)
      ).unwrap();
      const { statusCode, data, message } = response;
      if (statusCode === 201) {
        toastSuccess(message);
        setCurrentItem(data);
        if (action === "Approve") {
          setIsProcessing(false);
        }
        if (action === "Reschedule") {
          set_is_reschudel_Processing(false);

          setRescheduleModal(false);
        }

        seteditviewModal(false);
        // setApproveModal(false);
        setShow(false);
        setDeclineModal(false);
        fetchBookings();
      } else {
        setIsProcessing(false);
      }
      return { success: true };
    } catch (error) {
      console.error("Error updating booking status:", error);
      return {
        success: false,
        error: error.message || "Failed to update booking status",
      };
    } finally {
      setIsProcessing(false);
      set_is_del_btn_Processing(false);
    }
  };

  const update_booking_approval = async (bookingId) => {
    const otp = Number(otpInputs.join("")); // combine digits

    setIsProcessing(true);

    try {
      const payload = {
        booking_id: bookingId,
        otp: otp,
      };

      const response = await dispatch(
        vendor_approved_slot_booking(payload)
      ).unwrap();
      const { statusCode, data, message } = response;

      if (statusCode === 201) {
        toastSuccess(message);
        seteditviewModal(false);
        fetchBookings();

        //  <div className=".+g.ip;l> "></div>
      } else {
        toastError(message);
      }
      return { success: true };
    } catch (error) {
      console.error("Error updating booking status:", error);
      toastError(error.message || "Failed to update booking status");
      return { success: false };
    } finally {
      setIsProcessing(false);
    }
  };

  // Call the function with parameters
  // update_booking_status(currentItem.booking_id, 1);

  const renderContent = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="10">
            <Loader />
          </td>
        </tr>
      );
    } else if (bookings.length > 0) {
      return (
        <>
          {/* <tr style={{ background: "#f9f9ff" }}>
                        <td>1</td>
                        <td>2025-04-21</td>
                        <td>John Doe</td>
                        <td>Health</td>
                        <td>Dentist</td>
                        <td>10:00 AM - 11:00 AM</td>
                        <td><span className="badge bg-success">Paid</span></td>
                        <td>Credit</td>
                        <td><span className="badge text-success py-2" style={{backgroundColor:'#E3FFDE',width:'80px'}}>Confirmed</span></td>
                        <td>
                            <div className="d-flex justify-content-center gap-3">
                                <span className="bg-primary px-2 py-1 rounded-2">
                                    <i className="fa-solid fa-eye text-light" style={{ cursor: "pointer" }}></i>
                                </span>
                            </div>
                        </td>
                    </tr>
                    <tr style={{ background: "#f9f9ff" }}>
                        <td>3</td>
                        <td>2025-04-22</td>
                        <td>Jane Smith</td>
                        <td>Consultation</td>
                        <td>Cardiology</td>
                        <td>2:00 PM - 3:00 PM</td>
                        <td><span className="badge bg-warning text-dark">Unpaid</span></td>
                        <td>Free Credit</td>
                        <td><span className="badge text-danger py-2" style={{backgroundColor:'#FFE6E6',width:'80px'}}>Declined</span></td>
                        <td>
                            <div className="d-flex justify-content-center gap-3">
                                <span className="bg-primary px-2 py-1 rounded-2">
                                    <i className="fa-solid fa-eye text-light" style={{ cursor: "pointer" }}></i>
                                </span>
                            </div>
                        </td>
                    </tr>
                    <tr style={{ background: "#f9f9ff" }}>
                        <td>2</td>
                        <td>2025-04-22</td>
                        <td>Jane Smith</td>
                        <td>Consultation</td>
                        <td>Cardiology</td>
                        <td>2:00 PM - 3:00 PM</td>
                        <td><span className="badge bg-warning text-dark">Unpaid</span></td>
                        <td>Free Credit</td>
                        <td><span className="badge text-primary py-2" style={{backgroundColor:'#D9E9FF',width:'80px'}}>Pending</span></td>
                        <td>
                            <div className="d-flex justify-content-center gap-3">
                                <span className="bg-primary px-2 py-1 rounded-2">
                                    <i className="fa-solid fa-eye text-light" style={{ cursor: "pointer" }}></i>
                                </span>
                            </div>
                        </td>
                    </tr> */}

          {bookings.map((item, idx) => (
            <tr key={idx} style={{ background: "#f9f9ff" }}>
              <td>{(page - 1) * limit + idx + 1}</td>
              <td>{item.booking_date}</td>
              <td>{item.user_name ? item.user_name : "--"}</td>
              <td>{item.category_name}</td>
              <td>{item.subcategory_name}</td>
              <td>{item.slot_time}</td>
              <td>{item.payment_status}</td>
              {/* <td>
                                {item.payment_status === 1 ? (
                                    <span className="badge bg-success">Paid</span>
                                ) : (
                                    <span className="badge bg-warning text-dark">Unpaid</span>
                                )}
                            </td> */}
              {/* <td>{item.method ? item.method : '--'}</td> */}
              {/* <td>{item.booking_status ? item.booking_status : '--'}</td> */}
              <td>
                {item.booking_status === "Approved" ? (
                  <span
                    className="badge text-success py-2 d-inline-block text-center"
                    style={{ backgroundColor: "#E3FFDE", width: "80px" }}
                  >
                    {item.booking_status}
                  </span>
                ) : item.booking_status === "Rescheduled" ? (
                  <span
                    className="badge text-primary py-2 d-inline-block text-center"
                    style={{ backgroundColor: "#D9E9FF", width: "80px" }}
                  >
                    Rescheduled
                  </span>
                ) : item.booking_status === "Declined" ? (
                  <span
                    className="badge py-2 d-inline-block text-center"
                    style={{ backgroundColor: "#FFE6E6", width: "80px",color:'red' }}
                  >
                    Declined
                  </span>
                ) : item.booking_status === "Pending" ? (
                  <span
                    className="badge text-primary py-2 d-inline-block text-center"
                    style={{ backgroundColor: "#D9E9FF", width: "80px" }}
                  >
                    Pending
                  </span>
                ) : (
                  "--"
                )}
              </td>
              <td>
                <div className="d-flex justify-content-center gap-3">
                  <span
                    className="bg-primary px-2 py-1 rounded-2"
                    onClick={() => handleViewDetails(item)}
                  >
                    <i
                      className="fa-solid fa-eye text-light"
                      style={{ cursor: "pointer" }}
                    ></i>
                  </span>

                  {item.otp_verified === 2 ||
                  item.booking_status === "Rescheduled" ||
                  item.booking_status === "Declined" ? (
                    <span className="bg-secondary px-2 py-1 rounded-2">
                      <i
                        className="fa-solid fa-edit text-light"
                        style={{ cursor: "pointer" }}
                      ></i>
                    </span>
                  ) : (
                    <span
                      className="bg-warning px-2 py-1 rounded-2"
                      onClick={() => handleEditViewDetails(item)}
                    >
                      <i
                        className="fa-solid fa-edit text-light"
                        style={{ cursor: "pointer" }}
                      ></i>
                    </span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </>
      );
    } else {
      return (
        <tr>
          <td colSpan="10">
            <div className="w-100 text-center py-5">
              <h5 className="text-muted">Bookings Not Received</h5>
              <p className="text-secondary">
                You haven’t received any bookings yet. Stay tuned!
              </p>
            </div>
          </td>
        </tr>
      );
    }
  };

  return (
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
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-semibold mb-0">Bookings Details</h5>
              <div className="d-flex gap-2 align-items-center mt-3">
                <div
                  className="d-flex align-items-center px-2 rounded-4"
                  style={{ backgroundColor: "#f1efff", height: "38px" }}
                >
                  <FaSearch className="me-2 text-muted" />
                  <input
                    type="search"
                    placeholder="Search"
                    className="form-control p-0 search-input-custom"
                    style={{ backgroundColor: "#f1efff", border: "none" }}
                    value={tempSearch}
                    onChange={handleSearchChange}
                    onKeyPress={handleKeyPress}
                  />
                  {tempSearch && (
                    <span
                      className="text-muted me-2"
                      style={{ cursor: "pointer" }}
                      onClick={resetSearch}
                    >
                      ✕
                    </span>
                  )}
                </div>
                {/* <div
                                    className="d-flex justify-content-center align-items-center rounded-4"
                                    style={{ backgroundColor: "#f1efff", width: "38px", height: "38px", cursor: "pointer" }}
                                    onClick={handleFilterClick}

                                >
                                    <FaFilter className="text-primary" />
                                </div> */}
                {/* <div
                                    className="d-flex justify-content-center align-items-center rounded-4"
                                    style={{ backgroundColor: "#f1efff", width: "38px", height: "38px" }}
                                >
                                    <FaSortAmountDown className="text-primary" />
                                </div> */}
              </div>
            </div>

            <div className="mt-4">
              <div
                className="table-responsive rounded-3 overflow-hidden"
                style={{ background: "#f7f7fb" }}
              >
                <table className="table mb-0 text-center align-middle">
                  <thead
                    className="text-dark small"
                    style={{
                      background: "linear-gradient(90deg, #e7e8f9, #f1f2fb)",
                      color: "#333",
                    }}
                  >
                    <tr>
                      <th>S.No</th>
                      <th>Date</th>
                      <th>Student Name</th>
                      <th>Category</th>
                      <th>Sub Category</th>
                      <th>Slot</th>
                      <th>Payment</th>
                      {/* <th>Method</th> */}
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>{renderContent()}</tbody>
                </table>
              </div>

              {/* Pagination and Items Per Page */}

              <div class="d-flex justify-content-end align-items-center me-4 mt-4">
                <ul className="pagination pagination-sm">
                  <Pagination
                    totalPages={totalPages}
                    currentPage={page}
                    setCurrentPage={setPage}
                  />
                </ul>
              </div>
              {/* detail view */}

              <Modal
                show={detailviewModal}
                onHide={handleClose}
                id="bookingDetailsModal"
                centered
              >
                <Modal.Header closeButton>
                  <Modal.Title className="">
                    {/* <img src="https://skillorea.com/assets/colorlogo-BRAx4_On.png" alt="Logo" width="180" /> */}
                    <strong className="fs-5">Booking Details</strong>
                  </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  {/* Fixed this section: replaced <p> with <div> */}
                  <div className="fw-bold mb-3" style={{ color: "#170645" }}>
                    <div className="fw-bold text-muted small">Booking ID:</div>
                    <div className="fw-semibold small">
                      {currentItem.booking_id ? currentItem.booking_id : "--"}
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Booking Name:
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.user_name ? currentItem.user_name : "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">Date</div>
                      <div className="fw-semibold small">
                        {currentItem.booking_date
                          ? currentItem.booking_date
                          : "--"}
                      </div>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Main category
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.category_name
                          ? currentItem.category_name
                          : "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">Slot</div>
                      <div className="fw-semibold small">
                        {currentItem.slot_time ? currentItem.slot_time : "--"}
                      </div>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Sub category
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.subcategory_name
                          ? currentItem.subcategory_name
                          : "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Payment status
                      </div>
                      <div
                        className="fw-semibold small "
                        style={{ backgroundColor: "transparent" }}
                      >
                        {currentItem.payment_status}
                      </div>
                    </div>
                  </div>

                  <div className="row mb-4">
                    <div className="col-12 text-center d-flex justify-content-center">
                      <div
                        style={{
                          background: "#eef0ff",
                          padding: "10px 20px",
                          borderRadius: "12px",
                        }}
                      >
                        <span className="text-muted fw-semibold small">
                          Booking Status
                        </span>
                        <br />
                        <span className="text-primary fw-bold small">
                          {currentItem.booking_status
                            ? currentItem.booking_status
                            : "--"}
                        </span>
                      </div>
                    </div>
                  </div>
                </Modal.Body>
                {/* <Modal.Footer className="justify-content-center">
                                    <Button variant="secondary" onClick={handleClose} className="btn btn-custom px-4 fw-semibold" style={{ fontSize: '12px', backgroundColor: '#170645', borderColor: '#170645' }}>
                                        Close
                                    </Button>
                                </Modal.Footer> */}
              </Modal>

              {/* edit  modal */}
              <Modal
                show={editviewModal}
                onHide={handleEditModalClose}
                centered
              >
                <Modal.Header closeButton 
                // style={{ background: "#EAEAFF" }}
                >
                  <strong className="fs-5">Edit Booking Details</strong>
                </Modal.Header>
                <Modal.Body 
                // style={{ background: "#EAEAFF" }}
                >
                  <p className="fw-bold" style={{ color: "#170645" }}>
                    <div className="fw-bold text-muted small">Booking ID:</div>
                    <div className="fw-semibold small">
                      {currentItem.booking_id ? currentItem.booking_id : "--"}
                    </div>
                  </p>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Booking Name:
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.user_name || "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">Date</div>
                      <div className="fw-semibold small">
                        {currentItem.booking_date || "--"}
                      </div>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Main category
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.category_name || "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">Slot</div>
                      <div className="fw-semibold small">
                        {currentItem.slot_time || "--"}
                      </div>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Sub category
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.subcategory_name || "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Payment status
                      </div>
                      <div
                        className="fw-semibold small text-success"
                        style={{ backgroundColor: "transparent" }}
                      >
                        {currentItem.payment_status}
                      </div>
                    </div>
                  </div>

                  {currentItem.booking_status !== "Approved" && (
                    <div className="row text-center">
                      <div className="col-4">
                        <button
                          className="btn w-100"
                          style={{
                            backgroundColor: "#d4edda",
                            color: "#155724",
                            border: "1px solid #c3e6cb",
                            fontSize: "13px",
                          }}
                          onClick={() => {
                            update_booking_status(
                              currentItem.booking_id,
                              1,
                              "Approve"
                            );
                          }}
                          disabled={isProcessing}
                        >
                          {isProcessing ? "Processing..." : "Approve"}
                        </button>
                      </div>
                      <div className="col-4">
                        <button
                          className="btn w-100"
                          style={{
                            backgroundColor: " #fff3cd",
                            color: "#856404",
                            border: "1px solid #ffeeba",
                            fontSize: "13px",
                          }}
                          onClick={() => {
                            setShow(false);
                            setRescheduleModal(true);
                            set_re_schedule_booking_id(currentItem.booking_id);
                          }}
                        >
                          Reschedule
                        </button>
                      </div>
                      <div className="col-4 mb-4">
                        <button
                          className="btn w-100"
                          style={{
                            backgroundColor: "#f8d7da",
                            color: "#721c24",
                            border: "1px solid #f5c6cb",
                            fontSize: "13px",
                          }}
                          onClick={() => {
                            handleGetDeclineReason();
                            setShow(false);
                            setDeclineModal(true);
                            handleEditModalClose(false);
                            // update_booking_status(currentItem.booking_id, 1)
                            setDeclined_model_id(currentItem.booking_id);
                          }}
                        >
                          {is_del_btn_Processing ? "Processing..." : "Decline"}
                        </button>
                      </div>
                    </div>
                  )}

                  {currentItem.booking_status === "Approved" && (
                    <div className="row mb-1">
                      <div className="col-12 text-center d-flex justify-content-center">
                        {/* <div style={{ background: "#eef0ff", padding: "10px 20px", borderRadius: "12px" }}>
                                                    <span className="text-muted fw-semibold small">Booking Status</span><br />
                                                    <span className="text-primary fw-bold small">{currentItem.booking_status || '--'}</span>
                                                </div> */}
                        <div className="d-flex justify-content-center align-items-center">
                          <div
                            className="text-center rounded-4 py-4 px-2"
                            style={{ minWidth: "300px",backgroundColor:"#EAEAFF "}}
                          >
                            <h6
                              className="fw-bold mb-3"
                              style={{ color: "#0A0A4F" }}
                            >
                              Enter Booking code
                            </h6>
                            <div className="d-flex justify-content-center gap-3">
                              {otpInputs.map((digit, index) => (
                                <input
                                  key={index}
                                  type="text"
                                  maxLength="1"
                                  value={digit}
                                  onChange={(e) =>
                                    handleOtpChange(index, e.target.value)
                                  }
                                  ref={(el) => (inputRefs.current[index] = el)}
                                  className="form-control text-center fw-bold"
                                  style={{
                                    width: "40px",
                                    height: "40px",
                                    fontSize: "24px",
                                    border: "2px solid #0A0A4F",
                                    borderRadius: "10px",
                                  }}
                                />
                              ))}
                            </div>

                            {/* <div className="d-flex justify-content-center gap-3 mb-2">
                                                            {[1, 2, 3, 4].map((i) => (
                                                                <input
                                                                    key={i}
                                                                    type="text"
                                                                    maxLength="1"
                                                                    className="form-control text-center fw-bold"
                                                                    style={{
                                                                        width: '40px',
                                                                        height: '40px',
                                                                        fontSize: '24px',
                                                                        border: '1px solid #000',
                                                                        borderRadius: '8px'
                                                                    }}
                                                                />
                                                            ))}
                                                        </div>                                                        */}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {currentItem.booking_status === "Approved" && (
                    <div className="row text-center mt-3 px-3">
                      <button
                        className="btn btn-custom fw-bold"
                       
                        onClick={() => {
                          update_booking_approval(
                            currentItem.booking_id,
                            1,
                            "Approve"
                          );
                        }}
                        disabled={isProcessing}
                      >
                        {isProcessing ? "Processing..." : "Submit"}
                      </button>

                      {/* <button
                                            className="btn col-12 fw-bold"
                                            style={{
                                                backgroundColor: '#0A0A4F',
                                                color: '#fff',
                                                borderRadius: '8px',
                                                padding: '10px 10px',
                                                fontSize: '16px'
                                            }}
                                        >
                                            Submit
                                        </button> */}
                    </div>
                  )}
                </Modal.Body>
              </Modal>

              {/* buttons */}
              <Modal show={show} onHide={handleModalClose} centered>
                <Modal.Header closeButton>
                  <strong className="fs-5">Booking Details</strong>
                </Modal.Header>
                <Modal.Body>
                  {/* Fixed this section: replaced <p> with <div> */}
                  <div className="fw-bold mb-3" style={{ color: "#170645" }}>
                    <div className="fw-bold text-muted small">Booking ID:</div>
                    <div className="fw-semibold small">
                      {currentItem.booking_id ? currentItem.booking_id : "--"}
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Booking Name:
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.user_name || "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">Date</div>
                      <div className="fw-semibold small">
                        {currentItem.booking_date || "--"}
                      </div>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Main category
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.category_name || "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">Slot</div>
                      <div className="fw-semibold small">
                        {currentItem.slot_time || "--"}
                      </div>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Sub category
                      </div>
                      <div className="fw-semibold small">
                        {currentItem.subcategory_name || "--"}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="fw-bold text-muted small">
                        Payment status
                      </div>
                      <div className="fw-semibold small text-success">
                        {currentItem.payment_status}
                      </div>
                    </div>
                  </div>

                  <div className="row mb-4">
                    <div className="col-12 text-center d-flex justify-content-center">
                      <div
                        style={{
                          background: "#eef0ff",
                          padding: "10px 20px",
                          borderRadius: "12px",
                        }}
                      >
                        <span className="text-muted fw-semibold small">
                          Booking Status
                        </span>
                        <br />
                        <span className="text-primary fw-bold small">
                          {currentItem.booking_status || "--"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="row text-center">
                    <div className="col-4">
                      <button
                        className="btn btn-custom-green w-100"
                        onClick={() => {
                          update_booking_status(currentItem.booking_id, 1);
                        }}
                        disabled={isProcessing}
                      >
                        {isProcessing ? "Processing..." : "Approve"}
                      </button>
                    </div>
                    <div className="col-4">
                      <button
                        className="btn btn-custom-skyblue w-100"
                        onClick={() => {
                          setShow(false);
                          setRescheduleModal(true);
                          // update_booking_status(currentItem.booking_id, 1)
                        }}
                      >
                        Reschedule
                      </button>
                    </div>
                    <div className="col-4">
                      <button
                        className="btn btn-custom-red w-100"
                        onClick={() => {
                          setShow(false);
                          setDeclineModal(true);
                          handleEditModalClose(false);
                          // update_booking_status(currentItem.booking_id, 1)
                          setDeclined_model_id(currentItem.booking_id);
                        }}
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </Modal.Body>
              </Modal>

              {/* Reschedule Modal */}
              <Modal
                show={rescheduleModal}
                onHide={() => setRescheduleModal(false)}
                centered
              >
                <Modal.Header closeButton>
                  {/* <Modal.Title>Reschedule Booking</Modal.Title> */}
                </Modal.Header>
                <Modal.Body>
                  <div
                    className="p-4 shadow-sm"
                    style={{ backgroundColor: "#eef0ff", borderRadius: "16px" }}
                  >
                    <h5 className="fw-semibold mb-3">
                      Send a request to the client to Reschedule the slot
                    </h5>

                    <div
                      className="p-3 bg-white rounded-3"
                      style={{ fontSize: "14px", lineHeight: "1.7" }}
                    >
                      <p>
                        <strong>Hello {user?.vendor_name}</strong>
                      </p>
                      <p>
                        We kindly request you to reschedule your selected slot,
                        as the current one is no longer available. Please choose
                        a new time that works best for you from the available
                        options.
                      </p>
                      <p>
                        Let us know if you need any assistance—we're happy to
                        help!
                      </p>
                      <p>
                        Best regards,
                        <br />
                        {user?.vendor_name}
                        <br />
                        {user?.academy_name}
                      </p>
                    </div>

                    <div className="d-flex justify-content-between mt-4">
                      <button
                        className="btn btn-custom align-items-center"
                        onClick={() => {
                          update_booking_status(
                            reschedule_booking_id,
                            2,
                            "Reschedule"
                          );
                        }}
                      >
                        {is_reschudel_Processing ? "Processing..." : "Send"}
                      </button>
                      <button
                        className="btn btn-custom-1 align-items-center"
                        onClick={() => {
                          setRescheduleModal(false);
                          setShow(true); // Go back to main modal
                        }}
                      >
                        <strong style={{ fontSize: "13px" }}>Back</strong>
                      </button>
                    </div>
                  </div>
                </Modal.Body>
              </Modal>

              {/* Decline Modal */}

              <Modal
                show={declineModal}
                onHide={() => {
                  setDeclineModal(false);
                }}
                centered
              >
                <Modal.Body className="p-4 text-center">
                  <p className="fw-semibold mb-3">
                    Are you sure you want to reject the slot?
                  </p>
                  {/* <p className="text-dark fw-bold mb-4">"{selectedBranch?.branch_name}"</p> */}
                  <div className="w-100 d-flex justify-content-center mb-4">
                    <div
                      class="alert alert-danger alert-dismissible fade show m-0 text-center p-2 w-75"
                      role="alert"
                    >
                      <p className="text-center text-danger mb-0 small">
                        <i
                          class="fas fa-exclamation-triangle text-danger"
                          style={{ backgroundColor: "transparent" }}
                        ></i>{" "}
                        You cannot change the status after deleting.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label></label>
                    <select
                      className="form-control rounded-3 mb-4"
                      style={{ border: "1px solid" }}
                      value={selectedReason}
                      onChange={(e) => setSelectedReason(e.target.value)}
                    >
                      <option disabled value="">
                        Choose a reason
                      </option>
                      {declineReason[0]?.reason.map((r, i) => (
                        <option key={i} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      justifyContent: "center",
                    }}
                  >
                    <Button
                      type="submit"
                      onClick={() =>
                        update_booking_status(declined_booking_id, 3, "Decline")
                      }
                      style={{
                        padding: "10px 0",
                        width: "120px",
                        backgroundColor: "#170645", // Bootstrap danger color
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "14px",
                        fontWeight: "500",
                        cursor: "pointer",
                      }}
                      disabled={is_del_btn_Processing || !selectedReason.trim()}
                    >
                      {is_del_btn_Processing ? "Processing..." : "Decline"}
                    </Button>

                    <Button
                      type="button"
                      onClick={() => setDeclineModal(false)}
                      style={{
                        padding: "10px 0",
                        width: "120px",
                        backgroundColor: "white",
                        color: "#111",
                        border: "1px solid #170645",
                        borderRadius: "4px",
                        fontSize: "14px",
                        fontWeight: "500",
                        cursor: "pointer",
                      }}
                    >
                      Close
                    </Button>
                  </div>
                </Modal.Body>
              </Modal>
            </div>
          </div>
        </div>
      </div>
      <style>
        {`
                .btn-custom{
                padding:10px 75px !important;
                }
                .btn-custom-1{
                border:1px solid #170645 !important;
                padding:10px 75px !important;
                }
                `}
      </style>
    </div>
  );
};

export default Vendor_Bookings;
