import React, { useState, useRef } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { Form, Row, Col } from "react-bootstrap";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import { slot_time_update } from "../../redux/slice/vendorSlice.js"; // Import your slice function
import { toastSuccess, toastError } from "../../utils/vendor_validation_schema/toasters.js";

const Vendor_Edit_Slot = ({
  slotInfo,
  selectedDate,
  currentMonth,
  currentYear,
  subcategory_id,
  subcategory_name,
  academy_id,
  branch_data,
  category_id,
  vendor_id,
  onCancel,
  onSave
}) => {
  const dispatch = useDispatch();
  
  // Remove useLocation and useNavigate since we're using props
  // const navigate = useNavigate();
  // const location = useLocation();
  
  // Use props instead of location.state
  const branchData = branch_data || {
    branchId: "BR001",
    open_time: "09:00 AM",
    close_time: "08:00 PM",
    available_days: ["MON", "TUE", "WED", "THU", "FRI"],
  };

  // Helper function to parse slot time string (e.g., "09:00 AM - 10:00 AM")
  const parseSlotTime = (slotTimeString) => {
    if (!slotTimeString) return { start: "", end: "" };
    
    const parts = slotTimeString.split(' - ');
    if (parts.length === 2) {
      return {
        start: to24HourDate(parts[0].trim()),
        end: to24HourDate(parts[1].trim())
      };
    }
    return { start: "", end: "" };
  };

  // Helper function to format date for input
  const formatDateForInput = (day, month, year) => {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  // Parse existing slot data and pre-populate form
  const slotTimes = parseSlotTime(slotInfo?.slot);
  
  const [isToggled, setIsToggled] = useState(false);
  const [startDate, setStartDate] = useState(
    formatDateForInput(selectedDate, currentMonth, currentYear)
  );
  const [endDate, setEndDate] = useState(
    formatDateForInput(selectedDate, currentMonth, currentYear)
  );
  const [startTime, setStartTime] = useState(slotTimes.start);
  const [endTime, setEndTime] = useState(slotTimes.end);
  const [loading, setLoading] = useState(false);
  const startTimeRef = useRef(null);
  const endTimeRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [selectedDays, setSelectedDays] = useState(branchData?.available_days || []);

  const toggleSidebar = () => setIsToggled((prev) => !prev);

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
  setLoading(true);

  // Simple validation
  let tempErrors = {};
  if (!startTime) tempErrors.startTime = "Start Time required";
  if (!endTime) tempErrors.endTime = "End Time required";

  if (Object.keys(tempErrors).length > 0) {
    setErrors(tempErrors);
    setLoading(false);
    return;
  }

  setErrors({});

  try {
    const formattedStartTime = dayjs(`2024-01-01T${startTime}`).format("hh:mm A");
    const formattedEndTime = dayjs(`2024-01-01T${endTime}`).format("hh:mm A");

    const payload = {
      id: slotInfo?.slot_id, 
      start_time: formattedStartTime,
      end_time: formattedEndTime,
    };

    console.log("Update Payload:", payload);

    // Call the API from edit component
    const response = await dispatch(slot_time_update(payload));

    if (slot_time_update.fulfilled.match(response)) {
      // Show toast success here (in edit component)
      toastSuccess(response.payload.message || "Slot updated successfully");
      
      // Pass updated data back to parent to update state
      if (onSave) {
        onSave({
          ...slotInfo,
          slot: `${formattedStartTime} - ${formattedEndTime}`,
        });
      }
    } else {
      toastError(response.payload?.message || "Failed to update slot");
      setLoading(false); // Keep edit mode open on failure
    }
  } catch (error) {
    console.error("Error updating slot:", error);
    toastError("An error occurred while updating the slot");
    setLoading(false); // Keep edit mode open on error
  }
  // Don't set loading false here for success case - let parent handle closing
};

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  const handleReset = () => {
    // Reset to original values
    const originalSlotTimes = parseSlotTime(slotInfo?.slot);
    setStartDate(formatDateForInput(selectedDate, currentMonth, currentYear));
    setEndDate(formatDateForInput(selectedDate, currentMonth, currentYear));
    setStartTime(originalSlotTimes.start);
    setEndTime(originalSlotTimes.end);
    setSelectedDays(branchData?.available_days || []);
    setErrors({});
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

  const FormRow = ({ label, id, type, value, onChange, inputRef, error, ...rest }) => {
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
              {...rest}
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

  return (
    <div className="dashboard">
      <Navbar toggleSidebar={toggleSidebar} user={{ name: "Guest" }} rewardPoint={0} handleLogout={() => {}} />

      <div id="wrapper" className={isToggled ? "toggled" : ""}>
        <Std_Sidebar isToggled={isToggled} />

        <div id="page-content-wrapper">
          <div className="container-fluid mt-5">
            <div className="d-flex justify-content-between w-100 mt-4">
              <p className="fw-semibold fs-5">Edit Slot - {subcategory_name}</p>
              <button 
                onClick={handleCancel} 
                className="btn px-3 me-2 py-2" 
                style={{ color: "#000", fontSize: "14px" }}
                disabled={loading}
              >
                <i className="fa-solid fa-arrow-left"></i> Back
              </button>
            </div>
      

            <div className="row">
              <div className="col-xl-6 col-lg-8 col-md-12" style={{ padding: "10px" }}>
                <form onSubmit={handleSubmit}>
                 

                  <FormRow
                    label="Start Time"
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={setStartTime}
                    inputRef={startTimeRef}
                    error={errors.startTime}
                  />

                  <FormRow
                    label="End Time"
                    id="endTime"
                    type="time"
                    value={endTime}
                    onChange={setEndTime}
                    inputRef={endTimeRef}
                    error={errors.endTime}
                  />

                  <div className="mt-4" style={{ display: "flex", gap: "12px" }}>
                    <button
                      type="submit"
                      disabled={loading}
                      style={{
                        padding: "10px 0",
                        width: "120px",
                        backgroundColor: loading ? "#ccc" : "#06103B",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "14px",
                        fontWeight: "500",
                        cursor: loading ? "not-allowed" : "pointer",
                      }}
                    >
                      {loading ? "Updating..." : "Update Slot"}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={loading}
                      style={{
                        padding: "10px 0",
                        width: "120px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "14px",
                        fontWeight: "500",
                        cursor: loading ? "not-allowed" : "pointer",
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Vendor_Edit_Slot;