import React, { useEffect, useRef, useState } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import {
  vendor_main_category_data_list,
  vendor_sub_category_data_list,
  vendor_create_academy_data,
  vendor_list_branch,
  vendor_list_branch_name,
} from "../../redux/slice/vendorSlice.js";
import { useAuth } from "../../hooks/authController.jsx";
import { useDispatch, useSelector } from "react-redux";
import { vendor_category_validation_schema } from "../../utils/vendor_validation_schema/validationSchema.js";
import { useFormik } from "formik";
import {
  toastSuccess,
  toastError,
} from "../../utils/vendor_validation_schema/toasters.js";
import { X, Clock, Image, Plus, Trash2 } from "lucide-react";
import TimePicker from "react-time-picker";
import "react-time-picker/dist/TimePicker.css";
import "react-clock/dist/Clock.css";
import { city_list, locality_list } from "../../api_services/apiConfig.js";
import { useNavigate } from "react-router-dom";

const Add_Category = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isToggled, setIsToggled] = useState(false);
  const toggleSidebar = () => setIsToggled((prev) => !prev);
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Category data states
  const [main_category_list, set_main_category_list] = useState([]);
  const [sub_category_list, set_sub_category_list] = useState([]);
  const [locality, setLocality] = useState([]);
  // Time picker states
  const [showSlotTimingsModal, setShowSlotTimingsModal] = useState(false);
  const [slotStartTime, setSlotStartTime] = useState("");
  const [slotEndTime, setSlotEndTime] = useState("");
  const [slotTimings, setSlotTimings] = useState([]);

  const startTimeRef = useRef(null);
  const endTimeRef = useRef(null);

  const [academyPreviewImage, setAcademyPreviewImage] = useState(null);

  // Handle image upload
  const handleacademyImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // ✅ Check if file is an image
    if (!file.type.startsWith("image/")) {
      toastError("Only image files are allowed");
      event.target.value = ""; // reset input
      return;
    }

    // ✅ Optional: size limit (e.g., 2MB)
    const MAX_SIZE_MB = 2;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toastError(`Image size should not exceed ${MAX_SIZE_MB}MB`);
      event.target.value = ""; // reset input
      return;
    }

    // ✅ If valid, create preview
    const reader = new FileReader();
    reader.onload = () => {
      setAcademyPreviewImage({
        file,
        preview: reader.result,
      });
    };
    reader.readAsDataURL(file);

    // ✅ Save to formik
    category_formik.setFieldValue("academy_image", file);
  };

  // Remove uploaded image
  const removeacdemyImage = () => {
    setAcademyPreviewImage(null);
    // Reset formik value if needed
    // formik.setFieldValue('academy_image', null);
  };

  const convertTo12HourFormat = (time24) => {
    if (!time24) return "";
    const [hourStr, minuteStr] = time24.split(":");
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12; // Convert '0' to '12'
    const hourFormatted = String(hour).padStart(2, "0");
    const minuteFormatted = minuteStr.padStart(2, "0");
    return `${hourFormatted}:${minuteFormatted} ${ampm}`;
  };

  const openTimePicker = (inputRef) => {
    if (inputRef.current) {
      inputRef.current.showPicker();
    }
  };
  // Image upload states
  const [previewImages, setPreviewImages] = useState([]);
  const MAX_IMAGES = 5;

  // Days selection
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  // Amenities state
  const [amenities, setAmenities] = useState([]);
  const [amenityInput, setAmenityInput] = useState("");

  const [cities, setCities] = useState([]);

  // Amenity validation function
  const validateAmenity = (input) => {
    if (!input || input.trim() === "") return false;

    const text = input.trim();

    // Check if it contains at least one letter
    const hasLetter = /[a-zA-Z]/.test(text);

    return hasLetter;
  };

  useEffect(() => {
    getMainCategoryList();
  }, []);

  const fetchValues = async () => {
    try {
      const state = await city_list({ state_id: 35 });
      setCities(state.data);
    } catch (error) {
      console.error("Error fetching state:", error);
    }
  };

  useEffect(() => {
    fetchValues();
  }, []);

  // Time state variables
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  // Format time to ensure it has AM/PM
  const formatTimeWithAMPM = (time) => {
    if (!time) return "";

    // If time already has AM/PM, return as is
    if (
      typeof time === "string" &&
      (time.includes("AM") || time.includes("PM"))
    ) {
      return time;
    }

    try {
      // Create a date object to format properly
      let timeStr = typeof time === "string" ? time : time.toString();

      // Handle case when time might be in 24-hour format
      if (!timeStr.includes(":")) {
        const hour = parseInt(timeStr.substring(0, 2));
        const minute = parseInt(timeStr.substring(2, 4) || "00");
        timeStr = `${hour}:${minute < 10 ? "0" + minute : minute}`;
      }

      const timeDate = new Date(`1970-01-01T${timeStr}`);
      if (isNaN(timeDate.getTime())) {
        throw new Error("Invalid time format");
      }

      return timeDate
        .toLocaleTimeString("en-US", {
          hour: "1-digit",
          minute: "2-digit",
          hour12: true,
        })
        .replace(/\s+/g, " ")
        .trim(); // Clean up any extra spaces
    } catch (error) {
      console.error("Error formatting time:", error);
      return time; // Return original if formatting fails
    }
  };

  // Check if both times are selected to enable the Add button
  const isAddButtonEnabled = slotStartTime !== "" && slotEndTime !== "";

  // Update formik values when time pickers change
  useEffect(() => {
    if (startTime) {
      const formattedStartTime = formatTimeWithAMPM(startTime);
      category_formik.setFieldValue("start_time", formattedStartTime);
    }
  }, [startTime]);

  useEffect(() => {
    if (endTime) {
      const formattedEndTime = formatTimeWithAMPM(endTime);
      category_formik.setFieldValue("end_time", formattedEndTime);
    }
  }, [endTime]);

  // Initialize time pickers from existing data if available
  useEffect(() => {
    // If we have data to pre-populate (e.g., when editing an existing record)
    if (category_formik.values.start_time) {
      setStartTime(category_formik.values.start_time);
    }
    if (category_formik.values.end_time) {
      setEndTime(category_formik.values.end_time);
    }
  }, []);

  const getMainCategoryList = async () => {
    try {
      const response = await dispatch(vendor_main_category_data_list());
      const { statusCode, data } = response.payload;

      if (statusCode === 201) {
        set_main_category_list(data);
      } else {
        set_main_category_list([]);
        console.error("Failed to fetch categories:", response);
      }
    } catch (error) {
      console.error("Error fetching main categories:", error);
      set_main_category_list([]);
    }
  };

  const handleMainCategoryChange = async (e) => {
    const categoryId = e.target.value;

    category_formik.setFieldValue("category_id", categoryId);

    if (categoryId) {
      try {
        const payload = {
          category_id: categoryId,
        };

        const response = await dispatch(
          vendor_sub_category_data_list(payload)
        ).unwrap();

        const { statusCode, data } = response;

        if (statusCode === 201) {
          // setShow(false);        // Close main modal
          // setApproveModal(true); // Open approve modal
          set_sub_category_list(data);
        } else {
          set_sub_category_list([]);
        }
      } catch (error) {
        console.error("Error fetching subcategories:", error);
        set_sub_category_list([]);
      }
    } else {
      set_sub_category_list([]);
    }
  };

  const handleSubCategoryChange = (e) => {
    category_formik.setFieldValue("subcategory_id", e.target.value);
  };

  // Image handling functions
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const MAX_SIZE_MB = 2;

    // ✅ Filter valid image files
    const validFiles = files.filter((file) => {
      if (!file.type.startsWith("image/")) {
        toastError("Only image files are allowed");
        e.target.value = ""; // reset input
        return false;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        toastError(`"${file.name}" exceeds ${MAX_SIZE_MB}MB size limit`);
        e.target.value = ""; // reset input
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    // ✅ Check maximum limit
    if (previewImages.length + validFiles.length > MAX_IMAGES) {
      toastError(`You can only upload a maximum of ${MAX_IMAGES} images`);
      e.target.value = ""; // reset input
      return;
    }

    // ✅ Create preview objects
    const newImages = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    const updatedImages = [...previewImages, ...newImages];

    // ✅ Update state & formik
    setPreviewImages(updatedImages);
    category_formik.setFieldValue(
      "academy_sub_images",
      updatedImages.map((img) => img.file)
    );

    e.target.value = ""; // clear input after success too (optional)
  };

  const removeImage = (index) => {
    const updatedImages = [...previewImages];

    // Revoke object URL to prevent memory leaks
    URL.revokeObjectURL(updatedImages[index].preview);

    updatedImages.splice(index, 1);
    setPreviewImages(updatedImages);
    category_formik.setFieldValue(
      "academy_sub_images",
      updatedImages.map((img) => img.file)
    );
  };

  // Days selection handling
  const toggleDay = (day) => {
    const currentDays = category_formik.values.available_days
      ? category_formik.values.available_days.split(",").filter((d) => d !== "")
      : [];

    if (currentDays.includes(day)) {
      category_formik.setFieldValue(
        "available_days",
        currentDays.filter((d) => d !== day).join(",")
      );
    } else {
      category_formik.setFieldValue(
        "available_days",
        currentDays.length > 0 ? [...currentDays, day].join(",") : day
      );
    }
  };

  // Slot timings functions
  const addSlotTiming = () => {
    const newSlot = `${slotStartTime} - ${slotEndTime}`;
    const updatedSlots = [...slotTimings, newSlot];
    setSlotTimings(updatedSlots);
    category_formik.setFieldValue("available_time", updatedSlots.join(","));
    // setShowSlotTimingsModal(false);
  };

  const removeSlotTiming = (index) => {
    const updatedSlots = [...slotTimings];
    updatedSlots.splice(index, 1);
    setSlotTimings(updatedSlots);
    category_formik.setFieldValue("available_time", updatedSlots.join(","));
  };

  // Amenities functions - UPDATED WITH VALIDATION
  const addAmenity = () => {
    const trimmedInput = amenityInput.trim();

    if (trimmedInput === "") {
      toastError("Please enter an amenity");
      return;
    }

    // Validate the amenity
    if (!validateAmenity(trimmedInput)) {
      toastError(
        "Amenity should contain text/letters and not be only numbers or special characters"
      );
      return;
    }

    // Check for duplicates
    if (amenities.includes(trimmedInput)) {
      toastError("This amenity is already added");
      return;
    }

    const newAmenities = [...amenities, trimmedInput];
    setAmenities(newAmenities);
    category_formik.setFieldValue("amenities", newAmenities.join(","));
    setAmenityInput("");
  };

  const removeAmenity = (index) => {
    const updatedAmenities = [...amenities];
    updatedAmenities.splice(index, 1);
    setAmenities(updatedAmenities);
    category_formik.setFieldValue("amenities", updatedAmenities.join(","));
  };

  const category_formik = useFormik({
    initialValues: {
      vendor_id: user?.vendor_id, // Using the provided ID as default
      category_id: "",
      subcategory_id: "",
      description: "",
      start_time: "",
      end_time: "",
      amenities: "",
      academy_image: "",
      academy_sub_images: [],
      academic_status: 1,
      address: "",
      locality: "",
      city: "",
      no_of_participants: "",
      branch_id: "",
    },
    validationSchema: vendor_category_validation_schema,
    onSubmit: async (values, { resetForm }) => {
      try {
        setLoading(true);
        const formattedStartTime = convertTo12HourFormat(values.start_time);
        const formattedEndTime = convertTo12HourFormat(values.end_time);
        // Format the data according to required structure
        const formData = new FormData();
        formData.append("vendor_id", user?.vendor_id);
        formData.append("category_id", values.category_id);
        formData.append("locality", values.locality);
        formData.append("address", values.address);
        formData.append("subcategory_id", values.subcategory_id);
        formData.append("description", values.description);
        formData.append("start_time", formattedStartTime);
        formData.append("end_time", formattedEndTime);
        formData.append("no_of_participants", values.no_of_participants);
        formData.append("branch_id", values.branch_id);

        const amenitiesArray = values.amenities
          .split(",")
          .filter((amenity) => amenity.trim() !== "");
        formData.append("amenities", JSON.stringify(amenitiesArray));

        formData.append("academic_status", values.academic_status);
        formData.append("academy_image", values.academy_image);

        values.academy_sub_images.forEach((image, index) => {
          formData.append(`academy_sub_images`, image);
        });

        const formDataObj = {};
        formData.forEach((value, key) => {
          formDataObj[key] = value;
        });

        const response = await dispatch(
          vendor_create_academy_data(formData)
        ).unwrap();

        if (response.statusCode === 201) {
          toastSuccess(response.message || "Category added successfully!");
          setLoading(false);
          navigate("/vendor/category");
          resetForm();
          setPreviewImages([]);
          removeacdemyImage();
          setSlotTimings([]);
          setAmenities([]);
          setLocality([]);
          setCities([]);
          fetchValues();
        } else {
          setError("Failed to fetch bookings data");
          setLoading(false);
        }
      } catch (error) {
        console.error("Error submitting form:", error);
        toastError(error.message);
        setLoading(false);
      }
    },
  });
  const { branchListName } = useSelector((state) => state.vendor);
  useEffect(() => {
    if (!user) return;

    const formData = new FormData();
    formData.append("vendor_id", user?.vendor_id);
    dispatch(vendor_list_branch_name(formData));
  }, [user]);

  return (
    <div className="dashboard">
      <Navbar
        toggleSidebar={toggleSidebar}
        user={{ name: user?.name || "Guest" }}
        rewardPoint={0}
        handleLogout={() => {}}
      />
      <div id="wrapper" className={isToggled ? "toggled" : ""}>
        <Std_Sidebar isToggled={isToggled} />
        <div id="page-content-wrapper">
          <div className="container-fluid mt-5">
            <div className="d-flex justify-content-between w-100 mt-4">
              <p className="fw-semibold fs-5">Add Categories</p>
              <div className="text-center">
                <a
                  href="/vendor/category"
                  className="btn px-3 me-2 py-2"
                  style={{
                    background: "#1A004D", // deep purple like in the image
                    color: "#fff",
                    fontSize: "14px",
                    borderRadius: "8px", // optional: matches rounded corner in image
                  }}
                >
                  <i className="fa-solid fa-arrow-left me-1"></i> Back
                </a>
              </div>
            </div>

            <div className="bg-white mt-2">
              <div className="row">
                <div className="col-9">
                  <form onSubmit={category_formik.handleSubmit}>
                    <div className="mb-3 row align-items-start">
                      <label
                        className="col-md-3 col-form-label fw-semibold"
                        style={{ fontSize: "14px" }}
                      >
                        Academy Image <span className="text-danger">*</span>
                      </label>
                      <div className="col-md-1 px-0">:</div>
                      <div className="col-md-8">
                        <div className="d-flex gap-3 flex-wrap">
                          {academyPreviewImage ? (
                            <div
                              className="border rounded position-relative"
                              style={{
                                width: "120px",
                                height: "120px",
                                overflow: "hidden",
                              }}
                            >
                              <img
                                src={academyPreviewImage.preview}
                                alt="Preview"
                                className="w-100 h-100 object-fit-cover"
                              />
                              <button
                                type="button"
                                className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 p-1"
                                onClick={removeacdemyImage}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ) : (
                            <label
                              className="border rounded d-flex flex-column align-items-center justify-content-center"
                              style={{
                                width: "120px",
                                height: "120px",
                                backgroundColor: "#F5F5FF",
                                cursor: "pointer",
                              }}
                            >
                              <Image size={24} className="text-primary mb-2" />
                              <span className="text-primary small">
                                Upload Image
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleacademyImageUpload}
                                style={{ display: "none" }}
                                multiple={false}
                              />
                            </label>
                          )}
                        </div>

                        {/* If using formik, add error handling here */}
                        {category_formik.touched.academy_image &&
                          category_formik.errors.academy_image && (
                            <div className="text-danger mt-1 small">
                              {category_formik.errors.academy_image}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="mb-3 row align-items-center">
                      <label
                        className="col-md-3 col-form-label fw-semibold"
                        style={{ fontSize: "14px" }}
                      >
                        Main Category <span className="text-danger">*</span>
                      </label>
                      <div className="col-md-1 px-0">:</div>
                      <div className="col-md-8">
                        <select
                          className={`form-select ${
                            category_formik.touched.category_id &&
                            category_formik.errors.category_id
                              ? "is-invalid"
                              : ""
                          }`}
                          name="category_id"
                          value={category_formik.values.category_id}
                          onChange={handleMainCategoryChange}
                          onBlur={category_formik.handleBlur}
                        >
                          <option value="">Select Main Category</option>
                          {main_category_list.length > 0 &&
                            main_category_list.map((main_cat) => (
                              <option key={main_cat._id} value={main_cat._id}>
                                {main_cat.category_name}
                              </option>
                            ))}
                        </select>
                        {category_formik.touched.category_id &&
                          category_formik.errors.category_id && (
                            <div className="invalid-feedback">
                              {category_formik.errors.category_id}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="mb-3 row align-items-center">
                      <label
                        className="col-md-3 col-form-label fw-semibold"
                        style={{ fontSize: "14px" }}
                      >
                        Sub Category <span className="text-danger">*</span>
                      </label>
                      <div className="col-md-1 px-0">:</div>
                      <div className="col-md-8">
                        <select
                          className={`form-select ${
                            category_formik.touched.subcategory_id &&
                            category_formik.errors.subcategory_id
                              ? "is-invalid"
                              : ""
                          }`}
                          name="subcategory_id"
                          value={category_formik.values.subcategory_id}
                          onChange={handleSubCategoryChange}
                          onBlur={category_formik.handleBlur}
                          disabled={!category_formik.values.category_id}
                        >
                          <option value="">Select Sub Category</option>
                          {sub_category_list.length > 0 &&
                            sub_category_list.map((sub_cat) => (
                              <option key={sub_cat._id} value={sub_cat._id}>
                                {sub_cat.subcategory_name}
                              </option>
                            ))}
                        </select>
                        {category_formik.touched.subcategory_id &&
                          category_formik.errors.subcategory_id && (
                            <div className="invalid-feedback">
                              {category_formik.errors.subcategory_id}
                            </div>
                          )}
                      </div>
                    </div>
                    <div className="mb-3 row align-items-center">
                      <label
                        className="col-md-3 col-form-label fw-semibold"
                        style={{ fontSize: "14px" }}
                      >
                        Branches<span className="text-danger">*</span>
                      </label>
                      <div className="col-md-1 px-0">:</div>
                      <div className="col-md-8">
                        <select
                          className="form-select"
                          name="branch_id"
                          value={category_formik.values.branch_id}
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            category_formik.setFieldValue(
                              "branch_id",
                              selectedId
                            );
                          }}
                        >
                          <option value="" disabled>
                            Select Branches
                          </option>
                          {branchListName?.map((branch, index) => (
                            <option key={index} value={branch._id}>
                              {branch.name}
                            </option>
                          ))}
                        </select>
                        {category_formik.touched.branch_id &&
                          category_formik.errors.branch_id && (
                            <div className="text-danger mt-1 small">
                              {category_formik.errors.branch_id}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="mb-3 row align-items-center">
                      <label
                        className="col-md-3 col-form-label fw-semibold"
                        style={{ fontSize: "14px" }}
                      >
                        Description <span className="text-danger">*</span>
                      </label>
                      <div className="col-md-1 px-0">:</div>
                      <div className="col-md-8">
                        <textarea
                          className={`form-control ${
                            category_formik.touched.description &&
                            category_formik.errors.description
                              ? "is-invalid"
                              : ""
                          }`}
                          placeholder="Enter Description"
                          rows="3"
                          name="description"
                          value={category_formik.values.description}
                          onChange={category_formik.handleChange}
                          onBlur={category_formik.handleBlur}
                        ></textarea>
                        {category_formik.touched.description &&
                          category_formik.errors.description && (
                            <div className="invalid-feedback">
                              {category_formik.errors.description}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="mb-3 row align-items-start">
                      <label
                        className="col-md-3 col-form-label fw-semibold"
                        style={{ fontSize: "14px" }}
                      >
                        Amenities <span className="text-danger">*</span>
                      </label>

                      <div className="col-md-1 px-0">:</div>
                      <div className="col-md-8">
                        <div className="input-group mb-2">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Enter Amenity"
                            value={amenityInput}
                            onChange={(e) => setAmenityInput(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addAmenity();
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="btn btn-outline-dark px-4"
                            style={{
                              fontSize: "14px",
                              fontWeight: 500,
                              borderColor: "#170645",
                              backgroundColor: "#170645",
                              color: "#fff",
                              padding: "12px 20px",
                            }}
                            onClick={addAmenity}
                          >
                            Add
                          </button>
                        </div>

                        {amenities.length > 0 && (
                          <div className="d-flex gap-2 flex-wrap mt-2">
                            {amenities.map((amenity, idx) => (
                              <div
                                key={idx}
                                className="d-flex align-items-center px-3 py-1 rounded-pill"
                                style={{
                                  backgroundColor: "#f0f0f0",
                                  color: "#170645",
                                  fontSize: "14px",
                                  border: "1px solid #ccc",
                                }}
                              >
                                <span>{amenity}</span>
                                <button
                                  type="button"
                                  className="btn btn-sm p-0 ms-2 text-danger"
                                  onClick={() => removeAmenity(idx)}
                                  style={{ lineHeight: 1 }}
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {category_formik.touched.amenities &&
                          category_formik.errors.amenities && (
                            <div className="text-danger mt-1 small">
                              {category_formik.errors.amenities}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="mb-3 row align-items-center">
                      <label
                        className="col-md-3 col-form-label fw-semibold"
                        style={{ fontSize: "14px" }}
                      >
                        Number of Participants Allowed
                        <span className="text-danger">*</span>
                      </label>
                      <div className="col-md-1 px-0">:</div>
                      <div className="col-md-8">
                        <input
                          type="number"
                          className={`form-control ${
                            category_formik.touched.no_of_participants &&
                            category_formik.errors.no_of_participants
                              ? "is-invalid"
                              : ""
                          }`}
                          name="no_of_participants"
                          value={category_formik.values.no_of_participants}
                          onChange={(e) => {
                            let value = e.target.value;

                            // Allow empty input to clear the field
                            if (value === "") {
                              category_formik.setFieldValue(
                                "no_of_participants",
                                ""
                              );
                              return;
                            }

                            // Convert and check numeric bounds
                            const numericValue = Number(value);
                            if (
                              !isNaN(numericValue) &&
                              numericValue >= 0 &&
                              numericValue <= 500
                            ) {
                              category_formik.setFieldValue(
                                "no_of_participants",
                                numericValue
                              );
                            }
                          }}
                          onBlur={category_formik.handleBlur}
                          onPaste={(e) => {
                            const pasteData = e.clipboardData.getData("Text");
                            const numericValue = Number(pasteData);
                            if (
                              isNaN(numericValue) ||
                              numericValue < 0 ||
                              numericValue > 500
                            ) {
                              e.preventDefault(); // block invalid pasted values
                            }
                          }}
                          onKeyDown={(e) => {
                            // Prevent typing of 'e', '+', and '-' in number field
                            if (["e", "E", "+", "-"].includes(e.key)) {
                              e.preventDefault();
                            }
                          }}
                          placeholder="Enter max participants"
                          min="0"
                          max="500"
                        />
                        {category_formik.touched.no_of_participants &&
                          category_formik.errors.no_of_participants && (
                            <div className="text-danger mt-1 small">
                              {category_formik.errors.no_of_participants}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="mb-3 row align-items-start">
                      <label
                        className="col-md-3 col-form-label fw-semibold"
                        style={{ fontSize: "14px" }}
                      >
                        Add Preview Images{" "}
                        <span className="text-danger">*</span>
                      </label>
                      <div className="col-md-1 px-0">:</div>
                      <div className="col-md-8">
                        <div className="d-flex gap-3 flex-wrap">
                          {previewImages.map((image, idx) => (
                            <div
                              key={idx}
                              className="border rounded position-relative"
                              style={{
                                width: "120px",
                                height: "120px",
                                overflow: "hidden",
                              }}
                            >
                              <img
                                src={image.preview}
                                alt={`Preview ${idx + 1}`}
                                className="w-100 h-100 object-fit-cover"
                              />
                              <button
                                type="button"
                                className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 p-1"
                                onClick={() => removeImage(idx)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}

                          {previewImages.length < MAX_IMAGES && (
                            <label
                              className="border rounded d-flex flex-column align-items-center justify-content-center"
                              style={{
                                width: "120px",
                                height: "120px",
                                backgroundColor: "#F5F5FF",
                                cursor: "pointer",
                              }}
                            >
                              <Image size={24} className="text-primary mb-2" />
                              <span className="text-primary small">
                                Upload Image
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                style={{ display: "none" }}
                                multiple={MAX_IMAGES - previewImages.length > 1}
                              />
                            </label>
                          )}
                        </div>
                        <div className="text-muted small mt-2">
                          Upload up to {MAX_IMAGES} images (required)
                        </div>

                        {category_formik.touched.academy_sub_images &&
                          category_formik.errors.academy_sub_images && (
                            <div className="text-danger mt-1 small">
                              {category_formik.errors.academy_sub_images}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <button
                        type="submit"
                        className="btn px-5 me-2"
                        style={{
                          fontSize: "14px",
                          fontWeight: "500",
                          color: "#fff",
                          backgroundColor: "#170645",
                        }}
                        disabled={loading}
                      >
                        {loading ? "Submitting..." : "Submit"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slot Timings Modal */}
      {showSlotTimingsModal && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add Slot Timing</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowSlotTimingsModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Start Time</label>
                  <select
                    className="form-select"
                    value={slotStartTime}
                    onChange={(e) => setSlotStartTime(e.target.value)}
                  >
                    <option value="">-- Select Start Time --</option>
                    {Array.from({ length: 24 }, (_, i) => i).map((hour) => {
                      const hourStr = hour % 12 === 0 ? 12 : hour % 12;
                      const period = hour < 12 ? "AM" : "PM";
                      return (
                        <React.Fragment key={hour}>
                          <option
                            value={`${hourStr}:00 ${period}`}
                          >{`${hourStr}:00 ${period}`}</option>
                          <option
                            value={`${hourStr}:30 ${period}`}
                          >{`${hourStr}:30 ${period}`}</option>
                        </React.Fragment>
                      );
                    })}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">End Time</label>
                  <select
                    className="form-select"
                    value={slotEndTime}
                    onChange={(e) => setSlotEndTime(e.target.value)}
                  >
                    <option value="">-- Select End Time --</option>
                    {Array.from({ length: 24 }, (_, i) => i).map((hour) => {
                      const hourStr = hour % 12 === 0 ? 12 : hour % 12;
                      const period = hour < 12 ? "AM" : "PM";
                      return (
                        <React.Fragment key={hour}>
                          <option
                            value={`${hourStr}:00 ${period}`}
                          >{`${hourStr}:00 ${period}`}</option>
                          <option
                            value={`${hourStr}:30 ${period}`}
                          >{`${hourStr}:30 ${period}`}</option>
                        </React.Fragment>
                      );
                    })}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-custom py-2 px-5 me-2 btn btn-secondary"
                  onClick={() => setShowSlotTimingsModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-custom py-2 px-5 me-2"
                  onClick={addSlotTiming}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <style>
        {`
                .form-select, .form-control,option{
                font-size:14px;
                }
                `}
      </style>
    </div>
  );
};

export default Add_Category;
