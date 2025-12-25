import React, { useState, useRef } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { book_slot } from "../../redux/slice/wellnessSlice.js";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/authController.jsx";
import { validateSlotFields } from "./validationSlot.js";
import { useDispatch } from "react-redux";
import { Form, Row, Col } from "react-bootstrap";

import {
  toastSuccess,
  toastError,
} from "../../utils/vendor_validation_schema/toasters.js";
import dayjs from "dayjs";
import { toast } from "react-toastify";

const Vendor_Add_Slot = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const location = useLocation();
  const subcategory_id = location.state?.subcategory_id || {};
  const academy_id = location.state?.academy_id;
  const branchData = location.state?.branchData || null;
  const [isToggled, setIsToggled] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const startTimeRef = useRef(null);
  const endTimeRef = useRef(null);
  const [errors, setErrors] = useState({});

  const toggleSidebar = () => setIsToggled((prev) => !prev);
  console.log("subcategory_id", subcategory_id);
  console.log("academy_id", academy_id);
  const [selectedDays, setSelectedDays] = useState(branchData?.available_days || []);


  const daysList = [
  { key: "MON", label: "Mon" },
  { key: "TUE", label: "Tue" },
  { key: "WED", label: "Wed" },
  { key: "THU", label: "Thu" },
  { key: "FRI", label: "Fri" },
  { key: "SAT", label: "Sat" },
  { key: "SUN", label: "Sun" },
];

const handleSubmit = async (e) => {
  e.preventDefault();

  const validationErrors = validateSlotFields({
    startDate,
    endDate,
    startTime,
    endTime,
  });

  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return;
  }

  setErrors({});

  const formattedStartDate = dayjs(startDate).format("DD-MM-YYYY");
  const formattedEndDate = dayjs(endDate).format("DD-MM-YYYY");

  const formattedStartTime = dayjs(`${startDate}T${startTime}`).format("hh:mm A");
  const formattedEndTime = dayjs(`${endDate}T${endTime}`).format("hh:mm A");

  const payload = {
    vendor_id: user?.vendor_id,
    branch_id: branchData?.branchId,
    subcategory_id: subcategory_id?._id || subcategory_id,
    start_date: formattedStartDate,
    end_date: formattedEndDate,
    start_time: formattedStartTime,
    end_time: formattedEndTime,
    academy_id: academy_id,
    selected_days: selectedDays, 
  };

  try {
    const response = await dispatch(book_slot(payload)).unwrap();
    toastSuccess(response?.message || "Slot added successfully!");
    handleReset();
    navigate(-1);
  } catch (err) {
    console.error("Error booking slot:", err);
    
    // Extract error message - prioritize 'error' field over 'message'
    const errorMessage = err?.error || err?.message || "Failed to book slot. Please try again.";
    
    console.log("Final error message:", errorMessage); // Debug log
    
    // Try different toast methods based on what's available
    if (typeof toastError === 'function') {
      toastError(errorMessage);
    } else if (typeof toast?.error === 'function') {
      toast.error(errorMessage);
    } else if (typeof toast === 'function') {
      toast(errorMessage, { type: 'error' });
    } else {
      // Fallback - show alert
      alert(`Error: ${errorMessage}`);
    }
  }
};


  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    setStartTime("");
    setEndTime("");
  };

  const FormRow = ({
    label,
    id,
    type,
    value,
    onChange,
    inputRef,
    error,
    ...rest
  }) => {
    return (
      <div style={{ marginBottom: "15px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <label htmlFor={id} style={{ width: "80px" }}>
            {label}
          </label>
          <span style={{ margin: "0 10px" }}>:</span>
          <div style={{ position: "relative", flexGrow: 1 }}>
            <input
              id={id}
              ref={inputRef}
              type={type}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              {...rest} // <-- now min, max, step, placeholder etc. will work
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                backgroundColor: "#efefef",
                fontSize: "14px",
                color: "#000",
                colorScheme: "light",
              }}
            />
          </div>
        </div>
        {error && (
          <p style={{ color: "red", marginLeft: "90px", fontSize: "12px" }}>
            {error}
          </p>
        )}
      </div>
    );
  };

 function to24HourDate(timeStr) {
  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":");

  if (modifier === "PM" && hours !== "12") {
    hours = parseInt(hours, 10) + 12;
  }
  if (modifier === "AM" && hours === "12") {
    hours = 0;
  }

  return `${hours.toString().padStart(2, "0")}:${minutes}`;
}

function isWithinTimeRange(startTime, endTime, openTime, closeTime) {
  const open = to24HourDate(openTime);
  const close = to24HourDate(closeTime);

  return startTime >= open && endTime <= close && startTime < endTime;
}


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
            <div className="d-flex justify-content-between w-100 mt-4">
              <p className="fw-semibold fs-5">Add Slot</p>
              <button
                onClick={() => navigate(-1)}
                className="btn px-3 me-2 fw-semibold"
                style={{ fontSize: "14px" }}
              >
                <i className="fa-solid fa-arrow-left me-1"></i> Back
              </button>
            </div>
            <div className="row">
              <div
                className="col-xl-6 col-lg-8 col-md-12"
                style={{ padding: "10px" }}
              >
                <form onSubmit={handleSubmit}>
                  <p className="mb-2 fw-bold">Date</p>
                  <FormRow
                    label="Start Date"
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={setStartDate}
                    error={errors.startDate}
                    min={new Date().toISOString().split("T")[0]} // ✅ today allowed, past disabled
                  />

                  <FormRow
                    label="End Date"
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={setEndDate}
                    error={errors.endDate}
                    min={new Date().toISOString().split("T")[0]} // ✅ today allowed, past disabled
                  />

                  <p className="mb-2 fw-bold">Time</p>
                  <FormRow
  label="Start Time"
  id="startTime"
  type="time"
  value={startTime}
  onChange={setStartTime}
  inputRef={startTimeRef}
  error={errors.startTime}
  min={to24HourDate(branchData.open_time)}   // pass from API
  max={to24HourDate(branchData.close_time)} // pass from API
/>

<FormRow
  label="End Time"
  id="endTime"
  type="time"
  value={endTime}
  onChange={setEndTime}
  inputRef={endTimeRef}
  error={errors.endTime}
  min={to24HourDate(branchData.open_time)}   
  max={to24HourDate(branchData.close_time)} 
/>

                  <div className="row my-4">
                    <p className="mb-2 fw-bold col-2">Day</p>
                    <div className="col-1 px-0">
                      :
                    </div>
                    <div className="col-9 px-0">
                      <Row className="g-3">
  {daysList
    .filter((day) => branchData?.available_days.includes(day.key))
    .map((day) => (
      <Col xs="auto" key={day.key}>
        <Form.Check
          type="checkbox"
          id={day.key}
          label={day.label}
          className="custom-check"
          checked={selectedDays.includes(day.key)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedDays((prev) => [...prev, day.key]);
            } else {
              setSelectedDays((prev) => prev.filter((d) => d !== day.key));
            }
          }}
        />
      </Col>
    ))}
</Row>

                    </div>
                  </div>

                  {/* Buttons */}
                  <div style={{ display: "flex", gap: "12px" }}>
                    <button
                      type="submit"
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
                      Submit
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      style={{
                        padding: "10px 0",
                        width: "120px",
                        backgroundColor: "white",
                        color: "#333",
                        border: "1px solid #d1d5db",
                        borderRadius: "4px",
                        fontSize: "14px",
                        fontWeight: "500",
                        cursor: "pointer",
                      }}
                    >
                      Reset
                    </button>
                  </div>
                </form>
              </div>
            </div>
            <div></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const FormRow = ({ label, id, type, value, onChange, inputRef }) => {
  return (
    <div
      style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}
    >
      <label htmlFor={id} style={{ width: "80px" }}>
        {label}
      </label>
      <span style={{ margin: "0 10px" }}>:</span>
      <div style={{ position: "relative", flexGrow: 1 }}>
        <input
          id={id}
          ref={inputRef}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            padding: "8px 10px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            backgroundColor: "#efefef",
            fontSize: "14px",
            color: "#000",
            colorScheme: "light",
          }}
        />
      </div>
    </div>
  );
};

export default Vendor_Add_Slot;
