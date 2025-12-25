import React, { useEffect, useState } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { Link } from "react-router-dom";
import {
  get_all_slots,
  multipleslots_delete,
  vendor_get_slots,
  vendor_slot_data_list,
} from "../../redux/slice/vendorSlice.js";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  get_available_slots_by_date,
  update_slot_status,
} from "../../redux/slice/wellnessSlice.js";
import { useAuth } from "../../hooks/authController.jsx";
import {
  toastSuccess,
  toastError,
} from "../../utils/vendor_validation_schema/toasters.js";
import Vendor_Edit_Slot from "./edit_slot.jsx";
import { Modal, Button } from "react-bootstrap"; // Import Modal and Button

const Vendor_Slot = () => {
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSlotData, setEditingSlotData] = useState(null);
  const navigate = useNavigate();
  const [isToggled, setIsToggled] = useState(false);
  const [availableSlots, setAvailableSlots] = useState({});
  const dispatch = useDispatch();
  const location = useLocation();
  const category_id = location.state?.category_id || null;
  const subcategory_id = location.state?.subcategory_id || null;
  const subcategory_name = location.state?.subcategory_name || null;
  const academy_id = location.state?.academy_id || null;
  const branch_data = location.state?.branch_data || null;
  const { user } = useAuth();
  const vendor_id = user?.vendor_id;

  // Delete modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [slotToDelete, setSlotToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);

  const toggleSidebar = () => setIsToggled((prev) => !prev);

  // Calendar state
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today.getDate());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [currentMonthYear, setCurrentMonthYear] = useState({
    month: today.getMonth() + 1,
    year: today.getFullYear(),
  });

  // Month names
  const monthNames = [
    "JANUARY",
    "FEBRUARY",
    "MARCH",
    "APRIL",
    "MAY",
    "JUNE",
    "JULY",
    "AUGUST",
    "SEPTEMBER",
    "OCTOBER",
    "NOVEMBER",
    "DECEMBER",
  ];

  // Day names
  const dayNames = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  // Process the API data for easy lookups
  const processApiData = (data) => {
    const availableDates = {};

    data.forEach((item) => {
      const [day, month, year] = item.date.split("-").map(Number);
      const key = `${day}-${month}-${year}`;
      availableDates[key] = item.slots;
    });
    return availableDates;
  };

  const findFirstAvailableDateFromToday = (slots, month, year, startDay) => {
    const daysInMonth = getDaysInMonth(month, year);

    for (let day = startDay; day <= daysInMonth; day++) {
      const key = `${day}-${month}-${year}`;
      if (
        slots[key] !== undefined &&
        slots[key].some((slot) => slot.slot_status !== "3")
      ) {
        return day;
      }
    }
    return null;
  };

  const findFirstAvailableDate = (slotsData, month, year) => {
    for (let day = 1; day <= 31; day++) {
      const key = `${day}-${month}-${year}`;
      if (slotsData[key]) {
        return day;
      }
    }
    return null;
  };

  const getDaysInMonth = (month, year) => {
    return new Date(year, month, 0).getDate();
  };

  const hasAvailableSlots = (day) => {
    const key = `${day}-${currentMonthYear.month}-${currentMonthYear.year}`;
    return (
      availableSlots[key] !== undefined &&
      availableSlots[key].some((slot) => slot.slot_status !== "3")
    );
  };

  const getVisibleDays = () => {
    const daysInMonth = getDaysInMonth(
      currentMonthYear.month,
      currentMonthYear.year
    );

    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    let minDay = 1;
    if (
      currentMonthYear.year === currentYear &&
      currentMonthYear.month === currentMonth
    ) {
      minDay = currentDay;
    }

    const days = [];

    if (selectedDate) {
      const startDay = Math.max(minDay, selectedDate - 3);
      const endDay = Math.min(startDay + 7, daysInMonth);
      for (let i = startDay; i <= endDay; i++) {
        const date = new Date(
          currentMonthYear.year,
          currentMonthYear.month - 1,
          i
        );
        const dayOfWeek = dayNames[date.getDay() === 0 ? 6 : date.getDay() - 1];
        days.push({
          day: i,
          dayName: dayOfWeek,
        });
      }
    } else {
      const endDay = Math.min(minDay + 6, daysInMonth);
      for (let i = minDay; i <= endDay; i++) {
        const date = new Date(
          currentMonthYear.year,
          currentMonthYear.month - 1,
          i
        );
        const dayOfWeek = dayNames[date.getDay() === 0 ? 6 : date.getDay() - 1];
        days.push({
          day: i,
          dayName: dayOfWeek,
        });
      }
    }
    return days;
  };

  const handleDateClick = (day) => {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    const clickedDate = new Date(
      currentMonthYear.year,
      currentMonthYear.month - 1,
      day
    );
    const todayDate = new Date(currentYear, currentMonth - 1, currentDay);

    if (clickedDate < todayDate) {
      return;
    }

    setSelectedDate(day);
    setSelectedSlot(null);
  };

  const handleSlotClick = (slot) => {
    setSelectedSlot(slot);
  };

  const changeMonth = (increment) => {
    let newMonth = currentMonthYear.month + increment;
    let newYear = currentMonthYear.year;

    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }

    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    if (
      newYear < currentYear ||
      (newYear === currentYear && newMonth < currentMonth)
    ) {
      return;
    }

    const newMonthYear = { month: newMonth, year: newYear };
    setCurrentMonthYear(newMonthYear);

    const firstAvailableDate = findFirstAvailableDate(
      availableSlots,
      newMonth,
      newYear
    );
    setSelectedDate(firstAvailableDate || null);
    setSelectedSlot(null);
  };

  const isCurrentMonth = () => {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();
    return (
      currentMonthYear.year === currentYear &&
      currentMonthYear.month === currentMonth
    );
  };

  const getAvailableSlots = () => {
    if (!selectedDate) return [];

    const key = `${selectedDate}-${currentMonthYear.month}-${currentMonthYear.year}`;
    return (availableSlots[key] || []).filter(
      (slot) => slot.slot_status !== "3"
    );
  };

  const toggleSlot = async (slotInfo) => {
    try {
      const response = await dispatch(
        update_slot_status({
          slot_id: slotInfo.slot_id,
          slot_status: 2,
        })
      );

      if (update_slot_status.fulfilled.match(response)) {
        toastSuccess(response.payload.message);

        const key = `${selectedDate}-${currentMonthYear.month}-${currentMonthYear.year}`;

        setAvailableSlots((prevSlots) => {
          const updatedSlots = [...(prevSlots[key] || [])].map((slot) =>
            slot.slot_id === slotInfo.slot_id
              ? { ...slot, slot_status: 2 }
              : slot
          );
          return {
            ...prevSlots,
            [key]: updatedSlots,
          };
        });
      } else {
        toastError("Failed to update slot status.");
      }
    } catch (error) {
      console.error("Error updating slot status:", error);
      toastError("An error occurred while updating the slot.");
    }
  };

  // Single slot delete function
  const confirmDeleteSlot = (slotInfo) => {
    setSlotToDelete(slotInfo);
    setShowDeleteModal(true);
  };

  const handleDeleteSlot = async () => {
    if (!slotToDelete) return;

    setDeleteLoading(true);
    try {
      const response = await dispatch(
        update_slot_status({
          slot_id: slotToDelete.slot_id,
          slot_status: 3,
        })
      );

      if (update_slot_status.fulfilled.match(response)) {
        toastSuccess("Slot removed successfully!");

        const key = `${selectedDate}-${currentMonthYear.month}-${currentMonthYear.year}`;

        setAvailableSlots((prevSlots) => {
          const updatedSlots = [...(prevSlots[key] || [])].filter(
            (slot) => slot.slot_id !== slotToDelete.slot_id
          );

          const newAvailableSlots = { ...prevSlots };
          if (updatedSlots.length === 0) {
            delete newAvailableSlots[key];
          } else {
            newAvailableSlots[key] = updatedSlots;
          }
          return newAvailableSlots;
        });

        setShowDeleteModal(false);
        setSlotToDelete(null);
      } else {
        toastError("Failed to delete slot.");
      }
    } catch (error) {
      console.error("Error deleting slot:", error);
      toastError("An error occurred while deleting the slot.");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Bulk delete functions
  const confirmBulkDelete = () => {
    if (selectedSlots.length === 0) {
      toastError("No slots selected for deletion");
      return;
    }
    setShowBulkDeleteModal(true);
  };

  const handleBulkDelete = async () => {
    setBulkDeleteLoading(true);
    try {
      const response = await dispatch(
        multipleslots_delete({ slot_ids: selectedSlots })
      );

      if (multipleslots_delete.fulfilled.match(response)) {
        toastSuccess("Selected slots deleted successfully!");
        fetchSlots();

        const key = `${selectedDate}-${currentMonthYear.month}-${currentMonthYear.year}`;

        setAvailableSlots((prevSlots) => {
          const updatedSlots = (prevSlots[key] || []).filter(
            (slot) => !selectedSlots.includes(slot.slot_id)
          );
          const newAvailableSlots = { ...prevSlots };
          if (updatedSlots.length === 0) {
            delete newAvailableSlots[key];
          } else {
            newAvailableSlots[key] = updatedSlots;
          }
          return newAvailableSlots;
        });

        setSelectedSlots([]);
        setSelectAll(false);
        setShowBulkDeleteModal(false);
      } else {
        toastError(response.payload?.message || "Failed to delete slots");
      }
    } catch (error) {
      console.error("Error deleting multiple slots:", error);
      toastError("An error occurred while deleting slots.");
    } finally {
      setBulkDeleteLoading(false);
    }
  };

  const handleSlotCheckbox = (slotId) => {
    setSelectedSlots((prev) => {
      if (prev.includes(slotId)) {
        return prev.filter((id) => id !== slotId);
      } else {
        return [...prev, slotId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedSlots([]);
    } else {
      const allSlotIds = getAvailableSlots().map((slot) => slot.slot_id);
      setSelectedSlots(allSlotIds);
    }
    setSelectAll(!selectAll);
  };

  const fetchSlots = () => {
    if (category_id && subcategory_id && vendor_id) {
      const formData = new FormData();
      formData.append("subcategory_id", subcategory_id);
      formData.append("vendor_id", vendor_id);
      formData.append("academy_id", academy_id);

      dispatch(get_available_slots_by_date(formData)).then((response) => {
        if (get_available_slots_by_date.fulfilled.match(response)) {
          const processedData = processApiData(response.payload.data);
          setAvailableSlots(processedData);

          const today = new Date();
          const currentDay = today.getDate();
          const currentMonth = today.getMonth() + 1;
          const currentYear = today.getFullYear();

          if (
            currentMonthYear.year === currentYear &&
            currentMonthYear.month === currentMonth
          ) {
            const todayKey = `${currentDay}-${currentMonth}-${currentYear}`;
            const todayHasSlots =
              processedData[todayKey] !== undefined &&
              processedData[todayKey].some((slot) => slot.slot_status !== "3");

            if (todayHasSlots) {
              setSelectedDate(currentDay);
            } else {
              const firstAvailableDate = findFirstAvailableDateFromToday(
                processedData,
                currentMonth,
                currentYear,
                currentDay
              );
              if (firstAvailableDate) {
                setSelectedDate(firstAvailableDate);
              }
            }
          } else {
            const firstAvailableDate = findFirstAvailableDate(
              processedData,
              currentMonthYear.month,
              currentMonthYear.year
            );
            if (firstAvailableDate) {
              setSelectedDate(firstAvailableDate);
            }
          }
        }
      });
    }
  };

  useEffect(() => {
    fetchSlots();
  }, [category_id, subcategory_id, vendor_id, dispatch]);

  const visibleDays = getVisibleDays();

  return (
    <div className="dashboard">
      {!isEditing ? (
        <>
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
                <div className="d-flex justify-content-between w-100 mt-4">
                  <p className="fw-semibold fs-5">Slots:{subcategory_name}</p>
                  <div className="text-center">
                    <button
                      onClick={() =>
                        navigate("/vendor/slot/add", {
                          state: {
                            subcategory_id: subcategory_id,
                            academy_id: academy_id,
                            branchData: branch_data,
                          },
                        })
                      }
                      className="btn btn-custom px-3 me-2 py-2"
                    >
                      <i className="fa-solid fa-plus text-white me-2"></i>Add
                      New
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-center bg-light rounded py-3 mb-4">
                    <div className="d-flex justify-content-center align-items-center px-3 mb-3">
                      {!isCurrentMonth() && (
                        <span
                          className="fw-bold"
                          style={{ cursor: "pointer" }}
                          onClick={() => changeMonth(-1)}
                        >
                          <i className="fa-solid fa-chevron-left"></i>
                        </span>
                      )}
                      {isCurrentMonth() && (
                        <span style={{ width: "16px" }}></span>
                      )}
                      <strong className="fs-6 mx-4">
                        {monthNames[currentMonthYear.month - 1]}{" "}
                        {currentMonthYear.year}
                      </strong>
                      <span
                        className="fw-bold"
                        style={{ cursor: "pointer" }}
                        onClick={() => changeMonth(1)}
                      >
                        <i className="fa-solid fa-chevron-right"></i>
                      </span>
                    </div>
                    <div className="d-flex justify-content-center gap-2 px-2 mb-3">
                      <div className="d-flex justify-content-center gap-2">
                        {visibleDays.map(({ day, dayName }) => (
                          <div
                            key={day}
                            className="d-flex flex-column align-items-center"
                          >
                            <div
                              className="text-center"
                              style={{
                                width: "48px",
                                fontSize: "12px",
                                fontWeight: "500",
                                color: "#6B7280",
                              }}
                            >
                              {dayName}
                            </div>
                            <div
                              className={`date-btn d-flex align-items-center justify-content-center ${
                                selectedDate === day
                                  ? "selected-date"
                                  : hasAvailableSlots(day)
                                  ? "date-has-slots"
                                  : "bg-white"
                              }`}
                              style={{
                                width: "48px",
                                height: "48px",
                                border: "1px solid #E5E7EB",
                                borderRadius: "8px",
                                fontSize: "14px",
                                cursor: "pointer",
                                opacity: hasAvailableSlots(day) ? 1 : 0.7,
                                transition: "all 0.2s ease",
                              }}
                              onClick={() => handleDateClick(day)}
                            >
                              {day}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Available Time Slots */}
                  {selectedDate && hasAvailableSlots(selectedDate) && (
                    <div className="mb-4">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-semibold mb-0">
                          Available slots for {selectedDate}{" "}
                          {monthNames[currentMonthYear.month - 1]}:
                        </h5>
                        <div>
                          <input
                            type="checkbox"
                            checked={selectAll}
                            onChange={handleSelectAll}
                          />{" "}
                          <label>Select All</label>
                        </div>

                        <button
                          onClick={confirmBulkDelete}
                          className="btn btn-danger btn-sm ms-3"
                          disabled={selectedSlots.length === 0}
                        >
                          <i className="fa-solid fa-trash me-1"></i> Delete
                          Selected
                        </button>
                      </div>
                      <div className="row g-3">
                        {getAvailableSlots().map((slotInfo, idx) => (
                          <div
                            key={slotInfo.slot_id}
                            className="col-12 col-md-6 col-lg-6 col-xl-4 mb-2"
                          >
                            <div className="d-flex align-items-center gap-2 p-2 shadow-sm border-0">
                              <input
                                type="checkbox"
                                checked={selectedSlots.includes(
                                  slotInfo.slot_id
                                )}
                                onChange={() =>
                                  handleSlotCheckbox(slotInfo.slot_id)
                                }
                                style={{
                                  cursor: "pointer",
                                  marginRight: "8px",
                                }}
                              />

                              <div
                                className="px-3 py-2 rounded-3 text-center flex-grow-1"
                                style={{
                                  backgroundColor:
                                    selectedSlot === slotInfo.slot
                                      ? "#170645"
                                      : "",
                                  border:
                                    selectedSlot === slotInfo.slot
                                      ? "1px solid #fff"
                                      : "1px solid #000",
                                  color:
                                    selectedSlot === slotInfo.slot
                                      ? "#fff"
                                      : "#000",
                                  fontSize: 12,
                                  fontWeight: 600,
                                  minWidth: 120,
                                  cursor: "pointer",
                                }}
                                onClick={() => handleSlotClick(slotInfo.slot)}
                              >
                                {slotInfo.slot}
                              </div>

                              <div
                                className={`switch-box ${
                                  slotInfo.slot_status === "1"
                                    ? "slot-active"
                                    : ""
                                }`}
                                onClick={() => {
                                  if (slotInfo.slot_status === "1") {
                                    toggleSlot(slotInfo);
                                  }
                                }}
                              >
                                <div className="switch-toggle">
                                  <div className="circle" />
                                </div>
                              </div>

                              <button
                                onClick={() => {
                                  setEditingSlotData({
                                    slotInfo: slotInfo,
                                    selectedDate: selectedDate,
                                    currentMonth: currentMonthYear.month,
                                    currentYear: currentMonthYear.year,
                                    subcategory_id: subcategory_id,
                                    subcategory_name: subcategory_name,
                                    academy_id: academy_id,
                                    branch_data: branch_data,
                                    category_id: category_id,
                                    vendor_id: vendor_id,
                                  });
                                  setIsEditing(true);
                                }}
                                className="px-2 bg-warning py-1 rounded-1 border-0"
                                style={{
                                  display:
                                    slotInfo.slot_status === "1"
                                      ? "block"
                                      : "none",
                                }}
                              >
                                <i className="fa-solid fa-pen-to-square text-white"></i>
                              </button>

                              <button
                                onClick={() => confirmDeleteSlot(slotInfo)}
                                className="px-2 bg-danger py-1 rounded-1 border-0"
                              >
                                <i className="fa-solid fa-trash text-white"></i>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* No slots message */}
                  {selectedDate && !hasAvailableSlots(selectedDate) && (
                    <div className="alert alert-info">
                      No slots available for {selectedDate}{" "}
                      {monthNames[currentMonthYear.month - 1]}
                    </div>
                  )}

                  {/* No date selected message */}
                  {!selectedDate && (
                    <div className="alert alert-info">
                      Select a date to view available slots
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Single Slot Delete Confirmation Modal */}
          <Modal
            show={showDeleteModal}
            onHide={() => setShowDeleteModal(false)}
            centered
          >
            <Modal.Body className="p-4 text-center">
              <p className="fw-semibold mb-3">
                Are you sure you want to delete this slot?
              </p>
              <p className="text-dark fw-bold mb-4">
                "{slotToDelete?.slot || "This slot"}"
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
                style={{
                  display: "flex",
                  gap: "12px",
                  justifyContent: "center",
                }}
              >
                <Button
                  onClick={handleDeleteSlot}
                  style={{
                    padding: "10px 0",
                    width: "120px",
                    backgroundColor: "#170645",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                  disabled={deleteLoading}
                >
                  {deleteLoading ? "Processing..." : "Delete"}
                </Button>

                <Button
                  onClick={() => setShowDeleteModal(false)}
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

          {/* Bulk Delete Confirmation Modal */}
          <Modal
            show={showBulkDeleteModal}
            onHide={() => setShowBulkDeleteModal(false)}
            centered
          >
            <Modal.Body className="p-4 text-center">
              <p className="fw-semibold mb-3">
                Are you sure you want to delete selected slots?
              </p>
              <p className="text-dark fw-bold mb-4">
                {selectedSlots.length} slot(s) selected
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
                style={{
                  display: "flex",
                  gap: "12px",
                  justifyContent: "center",
                }}
              >
                <Button
                  onClick={handleBulkDelete}
                  style={{
                    padding: "10px 0",
                    width: "120px",
                    backgroundColor: "#170645",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                  disabled={bulkDeleteLoading}
                >
                  {bulkDeleteLoading ? "Processing..." : "Delete"}
                </Button>

                <Button
                  onClick={() => setShowBulkDeleteModal(false)}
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

          {/* CSS Styles */}
          <style>{`
            .selected-date {
                background-color: #170645;
                color: #fff;
                font-weight: 600;
            }
            
            .date-has-slots {
                background-color: #E1E1FF;
                color: #170645;
                font-weight: 500;
            }

            .switch-box {
                width: 44px;
                height: 24px;
                background: #ccc;
                border-radius: 12px;
                position: relative;
                transition: background-color 0.3s ease;
                cursor: pointer;
                flex-shrink: 0;
            }

            .switch-toggle {
                width: 100%;
                height: 100%;
                position: relative;
            }

            .switch-box .circle {
                width: 20px;
                height: 20px;
                background: #fff;
                border-radius: 50%;
                position: absolute;
                top: 2px;
                left: 2px;
                transition: all 0.3s ease;
                box-shadow: 0 0 2px rgba(0, 0, 0, 0.2);
            }

            .switch-box.slot-active {
                background: #170645;
            }

            .switch-box.slot-active .circle {
                left: 22px;
            }

            input[type="checkbox"]:checked {
                background-color: #170645;
                border-color: #170645;
            }
          `}</style>
        </>
      ) : (
        <Vendor_Edit_Slot
          {...editingSlotData}
          onCancel={() => {
            setIsEditing(false);
            setEditingSlotData(null);
          }}
          onSave={(updatedSlotData) => {
            const key = `${editingSlotData.selectedDate}-${editingSlotData.currentMonth}-${editingSlotData.currentYear}`;
            setAvailableSlots((prevSlots) => {
              const updatedSlots = [...(prevSlots[key] || [])].map((slot) =>
                slot.slot_id === editingSlotData.slotInfo.slot_id
                  ? { ...slot, slot: updatedSlotData.slot }
                  : slot
              );
              return { ...prevSlots, [key]: updatedSlots };
            });
            setIsEditing(false);
            setEditingSlotData(null);
          }}
        />
      )}
    </div>
  );
};

export default Vendor_Slot;
