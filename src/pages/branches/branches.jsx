import React, { useEffect, useState, useCallback } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
// import { FaUpload } from "react-icons/fa";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { FaEye, FaPen, FaTrash } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import { Table } from "react-bootstrap";
import { MdFormatListBulleted } from "react-icons/md";
import { CiFilter } from "react-icons/ci";
import { Link, useNavigate } from "react-router-dom";
import { Modal, Tab, Nav } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../hooks/authController.jsx";
import { FaArrowRightLong } from "react-icons/fa6";
import { FaExclamationCircle } from "react-icons/fa";
import { useMemo } from "react";
import {
  branch_edit_status,
  updateBranchStatusLocal,
  vendor_delete_branch,
  vendor_list_branch,
  vendor_shop_open_close_api,
} from "../../redux/slice/vendorSlice.js";
import {
  toastError,
  toastSuccess,
} from "../../utils/vendor_validation_schema/toasters.js";
import Pagination from "../../components/pagination.jsx";
import { set } from "date-fns";
import {
  academyTransfer,
  fetchAcademyBranch,
} from "../../redux/slice/branchSlice.js";

const Branches = () => {
  const [targetBranchId, setTargetBranchId] = useState("");
  const [branches, setBranches] = useState([]);
  const [showInactiveModal, setShowInactiveModal] = useState(false);
  const [customDates, setCustomDates] = useState({ start: "", end: "" });
  const [inactiveOption, setInactiveOption] = useState("8h");
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const { user } = useAuth();
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [isToggled, setIsToggled] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [search, setSearch] = useState("");
  const {
    branchListLoading,
    branchList,
    branchListError,
    branchTotalPages,
    deleteBranchLoading,
  } = useSelector((state) => state.vendor);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Handlers
  const handleEditClose = () => setShowEdit(false);
  const handleEditShow = (data) => {
    setSelectedBranch(data);
    setShowEdit(true);
  };

  // const { branches, loading, error, count } = useSelector(
  //   (state) => state.academyBranch
  // );

  // useEffect(() => {
  //   dispatch(fetchAcademyBranch({ branchId: "68b95b1f00d059cca9b858f4" }));
  // }, [dispatch]);

  const handleStatusChange = async (branchId, currentStatus) => {
    try {
      const formData = new FormData();
      formData.append("branch_id", branchId);
      formData.append("status", currentStatus === 1 ? 2 : 1);

      await dispatch(branch_edit_status(formData));

      fetchBranches(currentPage);
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleDeleteClose = () => setShowDelete(false);
  // const handleDeleteShow = (data) => {
  //   setSelectedBranch(data);
  //   setShowDelete(true);
  // };

  const toggleSidebar = () => setIsToggled(!isToggled);

  // Fetch branches function
  const fetchBranches = useCallback(
    async (page = currentPage) => {
      if (!user) return;
      try {
        const formData = new FormData();
        formData.append("page", page);
        formData.append("limit", 10);
        formData.append("vendor_id", user.vendor_id);
        formData.append("search", search);
        await dispatch(vendor_list_branch(formData));
      } catch (error) {
        console.error("Error fetching branches:", error);
      }
    },
    [user, search]
  );

  // Effect to fetch branches when user or currentPage changes
  useEffect(() => {
    if (!user) return;

    fetchBranches(currentPage);
  }, [user, currentPage, search]);

  // Handle delete branch
  const handleDeleteBranch = async () => {
    if (!selectedBranch) return;

    try {
      const formData = new FormData();
      formData.append("branch_id", selectedBranch._id);
      const response = await dispatch(vendor_delete_branch(formData));

      if (vendor_delete_branch.fulfilled.match(response)) {
        toastSuccess("Branch deleted successfully");
        setSelectedBranch(null);
        setTargetBranchId("");
        setSelected([]);
        setShow(false);

        // Refresh the current page data
        await fetchBranches(currentPage);
      } else if (vendor_delete_branch.rejected.match(response)) {
        toastError("Failed to delete branch");
      }
    } catch (error) {
      toastError("Failed to delete branch");
      console.error("Delete error:", error);
    }
  };
  const [show, setShow] = useState(false);
  const [activeTab, setActiveTab] = useState("change");

  const handleClose = () => {
    setSelectedBranch(null);
    setShow(false);
  };

  const handleUpdate = async () => {
    if (activeTab === "delete") {
      handleDeleteBranch();
    } else if (activeTab === "change") {
      // Collect all academies under the selected subcategories
      let academiesToSend = [];
      selected.forEach((subId) => {
        const sub = uniqueSubcategories.find((s) => s._id === subId);
        if (sub) {
          academiesToSend = [...academiesToSend, ...sub.academies];
        }
      });

      const payload = {
        targetBranchId,
        vendorClubIds: academiesToSend.map((academy) => academy._id), // ✅ send academy IDs
      };

      try {
        const response = await dispatch(academyTransfer(payload));

        if (response.meta.requestStatus === "fulfilled") {
          toastSuccess(
            response.payload?.message || "Branch transfer successful!"
          );
        } else {
          toastError(response.error?.message || "Something went wrong!");
        }
      } catch (err) {
        toastError("Unexpected error: " + err.message);
      } finally {
        setSelectedBranch(null);
        setTargetBranchId("");
        setSelected([]);
        setShow(false);
      }
    }
  };

  const handleShow = (data) => {
    setSelectedBranch(data);
    setShow(true);
  };

  useEffect(() => {
    const fetchBranches = async () => {
      if (show && selectedBranch) {
        try {
          const response = await dispatch(
            fetchAcademyBranch({ branchId: selectedBranch._id })
          );

          // ✅ if request failed
          if (response.error) {
            console.error("Failed to fetch branches:", response.error);
            setBranches([]);
            return;
          }

          if (response.payload && Array.isArray(response.payload)) {
            setBranches(response.payload);
          } else {
            setBranches([]);
          }
        } catch (err) {
          console.error("Unexpected error:", err);
          setBranches([]);
        }
      }
    };

    fetchBranches();
  }, [show, selectedBranch, dispatch]);

  const [selected, setSelected] = useState([]);

  // const branches = ["Cricket", "Football", "Hockey", "Cricket"];

  const toggleSelect = (subId) => {
    if (selected.includes(subId)) {
      setSelected(selected.filter((id) => id !== subId));
    } else {
      setSelected([...selected, subId]);
    }
  };

  const handleStatusClick = (data) => {
    setSelectedBranch(data);
    if (data.closure_type === null) {
      setShowInactiveModal(true);
    } else {
      // if inactive → activate directly
      updateShopStatus(true, null, null, data);
    }
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  // Helper function to add days to a date
  const addDaysToDate = (dateString, days) => {
    const date = new Date(dateString);
    date.setDate(date.getDate() + days);
    return date.toISOString().split("T")[0];
  };

  // Helper function to validate custom dates
  const validateCustomDates = (startDate, endDate) => {
    const today = getTodayDate();
    const start = new Date(startDate);
    const end = new Date(endDate);
    const todayDate = new Date(today);

    // Check if start date is not in the past
    if (start < todayDate) {
      return {
        isValid: false,
        error: "Start date cannot be in the past",
      };
    }

    // Check if end date is not before start date
    if (end < start) {
      return {
        isValid: false,
        error: "End date cannot be before start date",
      };
    }

    // Check if end date is not in the past
    if (end < todayDate) {
      return {
        isValid: false,
        error: "End date cannot be in the past",
      };
    }

    return {
      isValid: true,
      error: null,
    };
  };

  // Main submit function for shop closure
  const handleInactiveSubmit = () => {
    const today = getTodayDate();
    let startDate = null;
    let endDate = null;

    // Determine start_date and end_date based on selected option
    switch (inactiveOption) {
      case "8h":
        startDate = today;
        endDate = today;
        break;

      case "1w":
        startDate = today;
        endDate = addDaysToDate(today, 7);
        break;

      case "custom":
        // Validate custom dates first
        const validation = validateCustomDates(
          customDates.start,
          customDates.end
        );
        if (!validation.isValid) {
          toastError(validation.error);
          return;
        }
        startDate = customDates.start;
        endDate = customDates.end;
        break;

      case "always":
        startDate = today;
        endDate = null; // null indicates indefinite closure
        break;

      default:
        toastError("Please select a closure option");
        return;
    }

    // Call the shop status update function with closure dates
    updateShopStatus(false, startDate, endDate);
    setShowInactiveModal(false);
  };

  // Updated updateShopStatus function to handle closure dates
  const updateShopStatus = (
    newStatus,
    startDate = null,
    endDate = null,
    data
  ) => {
    const payload = {
      branch_id: newStatus === false ? selectedBranch?._id : data?._id,
      shop_time: newStatus ? 1 : 0,
    };

    // Add closure dates only when closing the shop
    if (!newStatus && startDate) {
      payload.start_date = startDate;
      if (endDate) {
        payload.end_date = endDate;
      }
    }

    dispatch(vendor_shop_open_close_api(payload))
      .then((response) => {
        if (response.payload?.statusCode === 201) {
          const formData = new FormData();
          formData.append("page", currentPage);
          formData.append("limit", 10);
          formData.append("vendor_id", user.vendor_id);
          formData.append("search", search);
          dispatch(vendor_list_branch(formData));
          console.log(response);

          // Show success message based on closure type
          if (!newStatus) {
            if (inactiveOption === "always") {
              toastSuccess("Shop closed indefinitely");
            } else if (inactiveOption === "custom") {
              toastSuccess(`Shop closed from ${startDate} to ${endDate}`);
            } else {
              toastSuccess(`Shop closed until ${endDate}`);
            }
          } else {
            toastSuccess("Shop opened successfully");
          }
        } else {
          console.error("Failed to update shop status:", response);
          toastError("Failed to update shop status");
        }
      })
      .catch((error) => {
        console.error("Error updating shop status:", error);
        toastError("Error updating shop status");
      })
      .finally(() => {
        // setIsLoading(false);
      });
  };

  console.log("selectedBranch", selectedBranch);
  console.log("branches", branches);

  const uniqueSubcategories = useMemo(() => {
    const map = new Map();

    branches?.forEach((academy) => {
      const sub = academy.subcategory_id;
      if (!map.has(sub._id)) {
        map.set(sub._id, {
          _id: sub._id,
          name: sub.subcategory_name,
          academies: [academy],
        });
      } else {
        map.get(sub._id).academies.push(academy);
      }
    });

    return Array.from(map.values());
  }, [branches]);

  return (
    <>
      <div className="dashboard">
        <Navbar toggleSidebar={toggleSidebar} />
        <div id="wrapper" className={isToggled ? "toggled" : ""}>
          <Std_Sidebar isToggled={isToggled} />
          <div id="page-content-wrapper">
            <div className="container-fluid mt-5">
              <div className="d-flex justify-content-between mb-3">
                <h5 className="fw-semibold">Branches</h5>
                <Link
                  to="/branches/add"
                  className="btn px-3 me-2 py-2"
                  style={{
                    background: "#170645",
                    color: "#fff",
                    fontSize: "13px",
                  }}
                >
                  <i className="fa-solid fa-plus text-white me-2"></i>Add Branch
                </Link>
              </div>

              <div className="">
                {/* Header Row */}
                <div
                  className="d-flex justify-content-between align-items-center rounded-top px-3 py-2"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(23, 6, 69, 1) 0%, rgba(9, 9, 121, 1) 71%)",
                  }}
                >
                  <h6 className="text-white mb-0">Branch Details</h6>
                  <div className="d-flex gap-1">
                    <Form.Control
                      type="text"
                      placeholder="Search"
                      className="search-input"
                      onChange={(e) => {
                        console.log("ee", e.target.value);
                        setSearch(e.target.value);
                      }}
                    />
                    {/* <Button
                    variant="light"
                    className="filter-btn px-2 py-1 rounded-3"
                  >
                    <CiFilter />
                  </Button> */}
                    {/* <Button
                    variant="light"
                    className="filter-btn px-2 py-1 rounded-3"
                  >
                    <MdFormatListBulleted />
                  </Button> */}
                  </div>
                </div>

                {/* Table */}
                <div
                  className="table-responsive overflow-hidden rounded-bottom-4"
                  style={{ background: "#f7f7fb" }}
                >
                  <Table
                    responsive
                    className="custom-table mb-0 rounded-bottom table table-striped"
                  >
                    <thead>
                      <tr>
                        <th className="px-2 fw-bold">S.No</th>
                        <th className="px-2 fw-bold">Branch Name</th>
                        <th className="px-2 fw-bold">Phone Number</th>
                        {/* <th className="px-2 fw-bold">Address</th> */}
                        <th className="px-2 fw-bold">Status</th>
                        <th className="px-2 fw-bold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branchListLoading ? (
                        <tr>
                          <td colSpan="6" className="text-center">
                            Loading...
                          </td>
                        </tr>
                      ) : branchListError ||
                        (branchList && branchList.length === 0) ? (
                        <tr>
                          <td colSpan="6" className="text-center">
                            No Branches
                          </td>
                        </tr>
                      ) : (
                        branchList?.map((row, index) => (
                          <tr key={row._id || index}>
                            <td className="py-0">
                              {(currentPage - 1) * 10 + index + 1}
                            </td>
                            <td className="py-0">{row.branch_name}</td>
                            <td className="py-0">{`+91 ${row.mobile_number}`}</td>
                            {/* <td className="py-0">{row.address}</td> */}

                            <td className="py-0">
                              <Button
                                variant={
                                  row.closure_type === null
                                    ? "outline-danger"
                                    : "outline-success"
                                }
                                style={{
                                  width: "11em",
                                  fontSize: "13px",
                                  backgroundColor:
                                    row.closure_type === null
                                      ? "#FDE6E6"
                                      : "#E6F9E6", // light red / light green
                                  color:
                                    row.closure_type === null
                                      ? "#B22222"
                                      : "#0B6623", // dark red / dark green
                                  borderColor:
                                    row.closure_type === null
                                      ? "#B22222"
                                      : "#0B6623", // dark border
                                  fontWeight: 600,
                                }}
                                onClick={() => handleStatusClick(row)}
                              >
                                {row.closure_type === null
                                  ? "Deactivate Branch"
                                  : "Activate Branch"}
                              </Button>
                            </td>

                            {/* <td className="py-0">
                            <div className="checkbox py-3">
                              <input
                                id={`toggle-${row._id}`} // link to label
                                type="checkbox"
                                checked={row.status === 1}
                                onChange={() => handleStatusChange(row._id, row.status)}
                              />
                              <label htmlFor={`toggle-${row._id}`}></label>
                            </div>
                          </td> */}
                            <td className="action-buttons">
                              <Button
                                style={{
                                  backgroundColor: " #fff3cd",
                                  color: "#856404",
                                  border: "1px solid #ffeeba",
                                  fontSize: "13px",
                                }}
                                onClick={() => handleEditShow(row)}
                              >
                                <FaEye />
                              </Button>

                              <Button
                                style={{
                                  backgroundColor: " #e7f1ff",
                                  color: "#004085",
                                  border: "1px solid #b8daff",
                                  fontSize: "13px",
                                }}
                                onClick={() =>
                                  navigate("/branches/view", {
                                    state: { branchDetails: row },
                                  })
                                }
                              >
                                <FaPen />
                              </Button>

                              <Button
                                style={{
                                  backgroundColor: "#f8d7da",
                                  color: "#721c24",
                                  border: "1px solid #f5c6cb",
                                  fontSize: "13px",
                                }}
                                onClick={() => handleShow(row)}
                              >
                                <FaTrash />
                              </Button>
                              {/* Modal */}
                              <Modal
                                show={show}
                                onHide={handleClose}
                                centered
                                size=""
                                style={{
                                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                                }}
                              >
                                <Modal.Header closeButton className="p-4">
                                  <Modal.Title>Delete Branch</Modal.Title>
                                </Modal.Header>
                                <Modal.Body className="p-4">
                                  <p>
                                    Before you delete this branch, you have the
                                    option to transfer its data and bookings to
                                    another one of your locations. You can also
                                    choose to permanently delete it.
                                  </p>

                                  {/* Toggle Tabs */}

                                  <div
                                    className="mb-4 d-flex align-items-center justify-content-center"
                                    style={{
                                      gap: "12px",
                                    }}
                                  >
                                    <label
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        cursor: "pointer",
                                      }}
                                    >
                                      <input
                                        type="radio"
                                        name="branchAction"
                                        value="change"
                                        checked={activeTab === "change"}
                                        onChange={() => setActiveTab("change")}
                                      />
                                      <span
                                        style={{
                                          fontWeight:
                                            activeTab === "change"
                                              ? "600"
                                              : "400",
                                        }}
                                      >
                                        Change Branch
                                      </span>
                                    </label>

                                    <span style={{ color: "#aaa" }}>|</span>

                                    <label
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        cursor: "pointer",
                                      }}
                                    >
                                      <input
                                        type="radio"
                                        name="branchAction"
                                        value="delete"
                                        checked={activeTab === "delete"}
                                        onChange={() => setActiveTab("delete")}
                                      />
                                      <span
                                        style={{
                                          fontWeight:
                                            activeTab === "delete"
                                              ? "600"
                                              : "400",
                                          color:
                                            activeTab === "delete"
                                              ? "#000"
                                              : "#888",
                                        }}
                                      >
                                        Delete Branch
                                      </span>
                                    </label>
                                  </div>

                                  <Tab.Content className="mb-3 d-flex align-items-center justify-content-center">
                                    <Tab.Pane
                                      eventKey="change"
                                      active={activeTab === "change"}
                                    >
                                      {/* Change Branch Content */}
                                      <div className="d-flex gap-3">
                                        <div className="branch-container">
                                          {uniqueSubcategories?.map(
                                            (sub, idx) => (
                                              <div
                                                key={sub._id}
                                                className={`branch-card ${
                                                  selected.includes(sub._id)
                                                    ? "active"
                                                    : ""
                                                }`}
                                              >
                                                <input
                                                  type="checkbox"
                                                  checked={selected.includes(
                                                    sub._id
                                                  )}
                                                  onChange={() =>
                                                    toggleSelect(sub._id)
                                                  }
                                                />
                                                <div className="branch-box"></div>
                                                <span>{sub.name}</span>
                                              </div>
                                            )
                                          )}
                                        </div>
                                      </div>

                                      <div className="mt-3 text-center">
                                        <label className="mb-3 fw-bold">
                                          Change To
                                        </label>
                                        <div className="d-flex gap-2 align-items-center">
                                          <input
                                            className="form-control"
                                            value={selectedBranch?.branch_name}
                                            readOnly
                                          />
                                          <span>
                                            <FaArrowRightLong />
                                          </span>
                                          <select
                                            className="form-select"
                                            value={targetBranchId}
                                            onChange={(e) =>
                                              setTargetBranchId(e.target.value)
                                            }
                                          >
                                            <option value="">
                                              Select Branch
                                            </option>
                                            {branchList.map((branch) => (
                                              <option
                                                key={branch._id}
                                                value={branch._id}
                                              >
                                                {branch.branch_name}
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                      </div>
                                    </Tab.Pane>

                                    <Tab.Pane
                                      eventKey="delete"
                                      active={activeTab === "delete"}
                                    >
                                      {/* Delete Branch Content */}
                                      <div className="d-flex flex-column align-items-center justify-content-center text-center">
                                        {/* Main Question */}
                                        <h6 className="fw-semibold mb-3">
                                          Are you sure wanna delete ?
                                        </h6>

                                        {/* Branch Name */}
                                        <h6 className="fw-bold mb-3">
                                          “Branch Name”
                                        </h6>

                                        {/* Warning Box */}
                                        <div
                                          className="d-flex align-items-center justify-content-center px-3 py-2 rounded"
                                          style={{
                                            backgroundColor: "#ffe0e0",
                                            color: "#d32f2f",
                                            fontSize: "14px",
                                            fontWeight: "500",
                                            maxWidth: "400px",
                                          }}
                                        >
                                          <FaExclamationCircle className="me-2" />
                                          <span>
                                            You cannot recover the data after
                                            you deleting
                                          </span>
                                        </div>
                                      </div>
                                    </Tab.Pane>
                                  </Tab.Content>
                                </Modal.Body>

                                <Modal.Footer className="d-flex justify-content-center">
                                  <Button
                                    className="btn-custom"
                                    onClick={handleUpdate}
                                  >
                                    Delete
                                  </Button>
                                  <Button
                                    style={{
                                      padding: "10px 0",
                                      width: "120px",
                                      backgroundColor: "white",
                                      color: "#111",
                                      border: "1px solid #d1d5db",
                                      borderRadius: "4px",
                                      fontSize: "14px",
                                      fontWeight: "500",
                                      cursor: "pointer",
                                    }}
                                    onClick={handleClose}
                                  >
                                    Cancel
                                  </Button>
                                </Modal.Footer>
                              </Modal>
                              {/* <Button
                                className="px-2 py-2"
                                style={{
                                  backgroundColor: "#E51414",
                                  fontSize: "13px",
                                  border: "none",
                                }}
                                onClick={() => handleDeleteShow(row)}
                              >
                                <FaTrash />
                              </Button> */}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>

                {/* Custom Pagination Component */}
                {branchTotalPages > 0 && (
                  <div className="d-flex justify-content-end align-items-center me-4 mt-4">
                    <ul className="pagination pagination-sm">
                      <Pagination
                        totalPages={branchTotalPages}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                      />
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <style>{`
        .checkbox {
            display: flex;
            align-items: center;
        }
 
        .checkbox input[type=checkbox] {
            display: none;
        }
 
        /* Default background color */
        .checkbox-container {
            position: relative;
            width: 50px;
            height: 25px;
            border-radius: 12.5px;
            background-color: #ccc;
            transition: background-color 0.3s ease-in-out;
            box-shadow: inset 1px 1px 2px rgba(0, 0, 0, 0.4);
            cursor: pointer;
        }
 
        /* When checked, change background color */
        .checkbox input[type=checkbox]:checked + .checkbox-container {
            background-color: #170645;
        }
 
        /* Toggle Button */
        .mark {
            position: absolute;
            left: 3px;
            top: 3.5px;
            height: 18px;
            width: 18px;
            border-radius: 50%;
            background-color: white;
            transition: all 0.3s ease-in-out;
            box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
        }
 
        /* Move toggle button to the right when checked */
        .checkbox input[type=checkbox]:checked + .checkbox-container .mark {
            left: 27px;
        }

        .custom-table {
          border: 1px solid #e6e6e6 !important;
          border-radius: 0px !important;
          overflow: hidden !important;
        }

        .table-container {
          background: white !important;
          padding: 20px;
          border-radius: 8px;
        }

        .search-input {
          max-width: 250px;
        }

        .custom-table th, 
        .custom-table td {
          vertical-align: middle;
        }

        .action-buttons button {
          margin-right: 5px;
        }

        .add-btn {
          background-color: #002b80;
          border: none;
        }

        .filter-btn {
          background-color: white;
          border: 1px solid #ccc;
        }

        .pagination-section {
          text-align: right;
          margin-top: 10px;
        }
      `}</style>

        {/* View/Edit Modal */}
        {/* View/Edit Modal */}
        <Modal show={showEdit} onHide={handleEditClose} centered size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Branch Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedBranch && (
              <Form>
                <Row className="mb-3 g-3">
                  <Col md={12}>
                    <Form.Group>
                      <Row className="align-items-center">
                        <Col sm={4}>
                          <Form.Label className="fw-bold small">
                            Branch Name
                          </Form.Label>
                        </Col>
                        <Col sm={1}>:</Col>
                        <Col sm={7}>
                          <span className="small">
                            {selectedBranch.branch_name || "--"}
                          </span>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Row className="align-items-center">
                        <Col sm={4}>
                          <Form.Label className="fw-bold small">
                            Phone Number
                          </Form.Label>
                        </Col>
                        <Col sm={1}>:</Col>
                        <Col sm={7}>
                          <span className="small">
                            {selectedBranch.mobile_number
                              ? `+91 ${selectedBranch.mobile_number}`
                              : "--"}
                          </span>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Row className="align-items-start">
                        <Col sm={4}>
                          <Form.Label className="fw-bold small">
                            Address
                          </Form.Label>
                        </Col>
                        <Col sm={1}>:</Col>
                        <Col sm={7}>
                          <span className="small">
                            {selectedBranch.address || "--"}
                          </span>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col>

                  {/* <Col md={12}>
                    <Form.Group>
                      <Row className="align-items-center">
                        <Col sm={4}>
                          <Form.Label className="fw-bold small">
                            Pincode
                          </Form.Label>
                        </Col>
                        <Col sm={1}>:</Col>
                        <Col sm={7}>
                          <span className="small">
                            {selectedBranch.pincode || "--"}
                          </span>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col> */}

                  <Col md={12}>
                    <Form.Group>
                      <Row className="align-items-start">
                        <Col sm={4}>
                          <Form.Label className="fw-bold small">
                            Available Days
                          </Form.Label>
                        </Col>
                        <Col sm={1}>:</Col>
                        <Col sm={7}>
                          <div className="d-flex flex-wrap gap-2">
                            {selectedBranch.available_days?.map(
                              (day, index) => (
                                <span
                                  key={index}
                                  className="badge bg-primary"
                                  style={{ fontSize: "12px" }}
                                >
                                  {day}
                                </span>
                              )
                            )}
                            {!selectedBranch.available_days?.length && (
                              <span className="text-muted small">
                                No days available
                              </span>
                            )}
                          </div>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Row className="align-items-center">
                        <Col sm={4}>
                          <Form.Label className="fw-bold small">
                            Operating Hours
                          </Form.Label>
                        </Col>
                        <Col sm={1}>:</Col>
                        <Col sm={7}>
                          <span className="small">
                            {selectedBranch.open_time || "--"} -{" "}
                            {selectedBranch.close_time || "--"}
                          </span>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Row className="align-items-center">
                        <Col sm={4}>
                          <Form.Label className="fw-bold small">
                            Location
                          </Form.Label>
                        </Col>
                        <Col sm={1}>:</Col>
                        <Col sm={7}>
                          <span className="small">
                            {selectedBranch.locality_name || ""},{" "}
                            {selectedBranch.city_name || ""},{" "}
                            {selectedBranch.state_name || ""}
                          </span>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Row className="align-items-center">
                        <Col sm={4}>
                          <Form.Label className="fw-bold small">
                            Status
                          </Form.Label>
                        </Col>
                        <Col sm={1}>:</Col>
                        <Col sm={7}>
                          <span
                            className={`badge ${
                              selectedBranch.closure_type === null
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          >
                            {selectedBranch.closure_type === null
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col>

                  {selectedBranch.closure_type && (
                    <>
                      {/* <Col md={12}>
                        <Form.Group>
                          <Row className="align-items-center">
                            <Col sm={4}>
                              <Form.Label className="fw-bold small">
                                Closure Type
                              </Form.Label>
                            </Col>
                            <Col sm={1}>:</Col>
                            <Col sm={7}>
                              <span className="small text-capitalize">
                                {selectedBranch.closure_type || "--"}
                              </span>
                            </Col>
                          </Row>
                        </Form.Group>
                      </Col> */}

                      {/* <Col md={12}>
                        <Form.Group>
                          <Row className="align-items-center">
                            <Col sm={4}>
                              <Form.Label className="fw-bold small">
                                Closure Start Date
                              </Form.Label>
                            </Col>
                            <Col sm={1}>:</Col>
                            <Col sm={7}>
                              <span className="small">
                                {selectedBranch.closure_start_date || "--"}
                              </span>
                            </Col>
                          </Row>
                        </Form.Group>
                      </Col> */}

                      {/* <Col md={12}>
                        <Form.Group>
                          <Row className="align-items-center">
                            <Col sm={4}>
                              <Form.Label className="fw-bold small">
                                Closure End Date
                              </Form.Label>
                            </Col>
                            <Col sm={1}>:</Col>
                            <Col sm={7}>
                              <span className="small">
                                {selectedBranch.closure_end_date || "--"}
                              </span>
                            </Col>
                          </Row>
                        </Form.Group>
                      </Col> */}
                    </>
                  )}
                </Row>
              </Form>
            )}
          </Modal.Body>
          <Modal.Footer
            style={{ display: "flex", justifyContent: "center", gap: "12px" }}
          >
            <button
              type="button"
              onClick={handleEditClose}
              style={{
                padding: "10px 0",
                width: "120px",
                backgroundColor: "#06103B",
                color: "white",
                border: "none",
                borderRadius: "4px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </Modal.Footer>
        </Modal>

        <Modal show={showDelete} onHide={handleDeleteClose} centered>
          <Modal.Body className="p-4 text-center">
            <p className="fw-semibold mb-3">Are you sure you want to delete?</p>
            <p className="text-dark fw-bold mb-4">
              "{selectedBranch?.branch_name}"
            </p>
            <div className="w-100 d-flex justify-content-center mb-4">
              <div
                className="alert alert-danger alert-dismissible fade show m-0 text-center p-2 w-75"
                role="alert"
              >
                <p className="text-center text-danger mb-0 small">
                  <i
                    className="fas fa-exclamation-triangle text-danger"
                    style={{ backgroundColor: "transparent" }}
                  ></i>{" "}
                  You cannot recover the data after deleting.
                </p>
              </div>
            </div>
            <div
              style={{ display: "flex", gap: "12px", justifyContent: "center" }}
            >
              <Button
                type="submit"
                onClick={handleDeleteBranch}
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
                disabled={deleteBranchLoading}
              >
                {deleteBranchLoading ? "Loading..." : "Delete"}
              </Button>

              <Button
                type="button"
                onClick={handleDeleteClose}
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

      <Modal
        show={showInactiveModal}
        onHide={() => setShowInactiveModal(false)}
        centered
      >
        <Modal.Body className="text-center p-4">
          <h5 className="fw-bold text-navy">Inactive Status ?</h5>
          <p className="small text-muted">
            Temporarily close your academy branch to new bookings. This status
            will prevent students from scheduling sessions during a specific
            period.
          </p>

          <div className="inactive-options">
            <label
              className={`option-box ${
                inactiveOption === "8h" ? "active" : ""
              }`}
            >
              <input
                type="radio"
                name="inactive"
                value="8h"
                checked={inactiveOption === "8h"}
                onChange={() => setInactiveOption("8h")}
              />
              8 Hours
            </label>

            <label
              className={`option-box ${
                inactiveOption === "1w" ? "active" : ""
              }`}
            >
              <input
                type="radio"
                name="inactive"
                value="1w"
                checked={inactiveOption === "1w"}
                onChange={() => setInactiveOption("1w")}
              />
              1 Week
            </label>

            <label
              className={`option-box ${
                inactiveOption === "always" ? "active" : ""
              }`}
            >
              <input
                type="radio"
                name="inactive"
                value="always"
                checked={inactiveOption === "always"}
                onChange={() => setInactiveOption("always")}
              />
              Always
            </label>

            <label
              className={`option-box ${
                inactiveOption === "custom" ? "active" : ""
              }`}
            >
              <input
                type="radio"
                name="inactive"
                value="custom"
                checked={inactiveOption === "custom"}
                onChange={() => setInactiveOption("custom")}
              />
              Custom
            </label>
          </div>

          {inactiveOption === "custom" && (
            <div className="mt-3 d-flex gap-5 justify-content-evenly">
              <div>
                <strong className="text-uppercase small">start date</strong>

                <Form.Control
                  type="date"
                  value={customDates.start}
                  onChange={(e) =>
                    setCustomDates({ ...customDates, start: e.target.value })
                  }
                />
              </div>

              <div>
                <strong className="text-uppercase small">end date</strong>

                <Form.Control
                  type="date"
                  className=""
                  value={customDates.end}
                  onChange={(e) =>
                    setCustomDates({ ...customDates, end: e.target.value })
                  }
                />
              </div>
            </div>
          )}
          <div className="d-flex">
            <Button
              className="w-100 mt-4 btn-custom-outline bg-white text-dark"
              onClick={() => setShowInactiveModal(false)}
            >
              Close
            </Button>
            <Button
              className="w-100 mt-4 btn-custom ms-2"
              onClick={handleInactiveSubmit}
            >
              Submit
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default Branches;
