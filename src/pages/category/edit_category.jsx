import React, { useEffect, useRef, useState } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { Button } from "react-bootstrap";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { wellness_detail_list_data } from "../../redux/slice/wellnessSlice.js";
import {
  vendor_main_category_data_list,
  vendor_sub_category_data_list,
  vendor_academy_profile_details_data,
  vendor_list_branch,
} from "../../redux/slice/vendorSlice.js";
import {
  vendor_category_validation_schema,
  vendor_edit_category_validation_schema,
} from "../../utils/vendor_validation_schema/validationSchema.js";
import { useFormik } from "formik";
import {
  toastSuccess,
  toastError,
} from "../../utils/vendor_validation_schema/toasters.js";
import { useDispatch, useSelector } from "react-redux";
import TimePicker from "react-time-picker";
import { X, Clock, Image, Plus, Trash2 } from "lucide-react";
import { vendor_category_update } from "../../api_services/apiConfig.js";
import { useAuth } from "../../hooks/authController.jsx";
import { city_list, locality_list } from "../../api_services/apiConfig.js";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Edit_Category = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const category_id = location.state?.category_id || null;
  const subcategory_id = location.state?.subcategory_id || null;
  const academy_id = location.state?.academy_id || null;
  const [isToggled, setIsToggled] = useState(false);
  const { user } = useAuth();
  const toggleSidebar = () => setIsToggled((prev) => !prev);
  const [loading, setLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [edit_category_data, setEditCategoryData] = useState({});
  const [error, setError] = useState(null);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  // Category data states
  const [main_category_list, set_main_category_list] = useState([]);
  const [sub_category_list, set_sub_category_list] = useState([]);
  const [locality, setLocality] = useState([]);
  const [cities, setCities] = useState([]);
  // Time picker states
  const [showSlotTimingsModal, setShowSlotTimingsModal] = useState(false);
  const [slotStartTime, setSlotStartTime] = useState("");
  const [slotEndTime, setSlotEndTime] = useState("");
  const [slotTimings, setSlotTimings] = useState([]);

  // Image upload states
  const [previewImages, setPreviewImages] = useState([]);
  const [academyPreviewImage, setAcademyPreviewImage] = useState(null);
  const MAX_IMAGES = 5;

  const [selectedCityId, setSelectedCityId] = useState("");
  const [selectedLocalityId, setSelectedLocalityId] = useState("");

  // Days selection
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  // Amenities state
  const [amenities, setAmenities] = useState([]);
  const [amenityInput, setAmenityInput] = useState("");

  // Time state variables
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  // Time format
  // Handle image upload

  const handleacademyImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const MAX_SIZE_MB = 2;

    if (!file.type.startsWith("image/")) {
      toastError("Only Image Files are allowed");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toastError("File Size Exceeds 2MB");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAcademyPreviewImage({
        file,
        preview: reader.result,
      });
    };
    reader.readAsDataURL(file);

    category_formik.setFieldValue("academy_image", file);

    event.target.value = "";
  };

  // Remove uploaded image
  const removeacdemyImage = () => {
    setAcademyPreviewImage(null);
    category_formik.setFieldValue("academy_image", "");
    // Reset formik value if needed
    // formik.setFieldValue('academy_image', null);
  };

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

  // fetch academy details
  const fetchAcademyDetails = async () => {
    const data = {
      vendor_id: user?.vendor_id,
      category_id: category_id,
      subcategory_id: subcategory_id,
      academy_id: academy_id,
    };
    const response = await dispatch(vendor_academy_profile_details_data(data));
    if (response.payload.statusCode === 201) {
      setEditCategoryData(response.payload.data);
      setLoading(false);
    } else {
      console.log("Error fetching academy details:", response.payload.message);
    }
  };
  const startTimeRef = useRef(null);
  const endTimeRef = useRef(null);
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchAcademyDetails();
  }, [category_id, subcategory_id, user]);

  // useEffect(() => {
  //   if (edit_category_data?.academy_sub_images?.length) {
  //     const existingPreviews = edit_category_data.academy_sub_images.map(url => ({
  //       url,
  //       isExisting: true
  //     }));
  //     setPreviewImages(existingPreviews);
  //   }
  // }, [edit_category_data]);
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
  const convertTo24HourFormat = (timeString) => {
    if (!timeString) return "";

    const [time, modifier] = timeString.split(" ");
    let [hours, minutes] = time.split(":").map(Number);

    if (modifier === "PM" && hours !== 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}`;
  };

  const convertTo12HourFormat = (time24) => {
    const [hours, minutes] = time24.split(":");
    const hourNum = parseInt(hours, 10);
    const period = hourNum >= 12 ? "PM" : "AM";
    const displayHour = hourNum % 12 || 12;

    return `${String(displayHour).padStart(2, "0")}:${minutes} ${period}`;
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

  // Helper function - place this OUTSIDE your component
  const parseTimeString = (timeStr) => {
    if (!timeStr) return new Date();

    try {
      const [time, period] = timeStr.split(" ");
      const [hours, minutes] = time.split(":");
      let hourNum = parseInt(hours, 10);

      if (period === "PM" && hourNum < 12) hourNum += 12;
      if (period === "AM" && hourNum === 12) hourNum = 0;

      const date = new Date();
      date.setHours(hourNum);
      date.setMinutes(parseInt(minutes, 10));
      date.setSeconds(0);

      return date;
    } catch (e) {
      console.error("Error parsing time string:", e);
      return new Date(); // Fallback to current time
    }
  };

  const openTimePicker = (inputRef) => {
    if (inputRef.current) {
      inputRef.current.showPicker();
    }
  };
  const handleSubCategoryChange = (e) => {
    category_formik.setFieldValue("subcategory_id", e.target.value);
  };

  // Image handling functions
  // 2 MB

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const MAX_SIZE_MB = 2;

    const totalCurrent =
      category_formik.values.academy_sub_images.length +
      category_formik.values.new_images.length;

    const remainingSlots = MAX_IMAGES - totalCurrent;

    if (files.length > remainingSlots) {
      toastError(`You can only add ${remainingSlots} more image(s)`);
      e.target.value = ""; // reset input
      return;
    }

    const selectedFiles = [];

    for (const file of files.slice(0, remainingSlots)) {
      // Check file type
      if (!file.type.startsWith("image/")) {
        toastError("Only Image Files are allowed");
        e.target.value = ""; // reset input
        return;
      }

      // Check file size
      if (file.size / 1024 / 1024 > MAX_SIZE_MB) {
        toastError("File Size Exceeds 2MB");
        e.target.value = ""; // reset input
        return;
      }

      selectedFiles.push(file);
    }

    if (selectedFiles.length === 0) {
      e.target.value = ""; // reset input
      return;
    }

    // Create preview objects
    const newPreviews = selectedFiles.map((file) => ({
      preview: URL.createObjectURL(file),
      isExisting: false,
      file,
    }));

    // Update preview state
    setPreviewImages((prev) => [...prev, ...newPreviews]);

    // Update Formik state
    category_formik.setFieldValue("new_images", [
      ...category_formik.values.new_images,
      ...selectedFiles,
    ]);

    e.target.value = ""; // ✅ reset input even after success
  };

  // Remove image (handles both existing and new images)
  const removeImage = (index) => {
    const imageToRemove = previewImages[index];
    const updatedPreviews = [...previewImages];

    // If it's a new image with preview URL, revoke it to prevent memory leaks
    if (!imageToRemove.isExisting && imageToRemove.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }

    // If it's an existing image, track it as removed in formik
    if (imageToRemove.isExisting) {
      category_formik.setFieldValue("removed_images", [
        ...category_formik.values.removed_images,
        imageToRemove.url,
      ]);
    } else {
      // If it's a new image, remove it from new_images array
      const newImagesUpdated = [...category_formik.values.new_images];
      const fileIndex = newImagesUpdated.findIndex(
        (f) => f === imageToRemove.file
      );
      if (fileIndex !== -1) {
        newImagesUpdated.splice(fileIndex, 1);
        category_formik.setFieldValue("new_images", newImagesUpdated);
      }
    }

    // Remove from preview array for UI
    updatedPreviews.splice(index, 1);
    setPreviewImages(updatedPreviews);
  };

  useEffect(() => {
    getMainCategoryList();
  }, []);

  // Days selection handling
  const toggleDay = (day) => {
    const currentDays = category_formik.values.available_days || [];

    if (currentDays.includes(day)) {
      category_formik.setFieldValue(
        "available_days",
        currentDays.filter((d) => d !== day)
      );
    } else {
      category_formik.setFieldValue("available_days", [...currentDays, day]);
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

  // Amenities functions
  const addAmenity = () => {
    const input = category_formik.values.amenityInput.trim();

    if (input) {
      const currentAmenities = Array.isArray(category_formik.values.amenities)
        ? category_formik.values.amenities
        : [];

      const newAmenities = [...currentAmenities, input];

      category_formik.setFieldValue("amenities", newAmenities);
      category_formik.setFieldValue("amenityInput", "");
      category_formik.setFieldTouched("amenities", true);
    }
  };

  const removeAmenity = (index) => {
    const currentAmenities = Array.isArray(category_formik.values.amenities)
      ? category_formik.values.amenities.filter((a) => a.trim() !== "")
      : [];

    const updatedAmenities = [...currentAmenities];
    updatedAmenities.splice(index, 1);

    category_formik.setFieldValue("amenities", updatedAmenities);
    category_formik.setFieldTouched("amenities", true);
  };

  const category_formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      vendor_id: user?.vendor_id,
      category_id: category_id || "",
      subcategory_id: subcategory_id || "",
      description: edit_category_data?.description || "",
      start_time: edit_category_data?.startTime || "",
      end_time: edit_category_data?.endTime || "",
      available_days: edit_category_data?.available_days || [],
      amenityInput: "",
      amenities: edit_category_data?.amenities || [],
      academy_sub_images: edit_category_data?.academy_sub_images || [], // Existing image URLs
      new_images: [], // New image files only
      removed_images: [], // Track removed existing images
      academic_status: edit_category_data?.academic_status || 1,
      academy_id: academy_id || "",
      academy_image: edit_category_data?.academy_image || [],
      address: edit_category_data?.address || "",
      locality: edit_category_data?.locality?._id || "",
      locality_name: edit_category_data?.locality?.locality_name || "",
      city: edit_category_data?.city_id || "",
      no_of_participants: edit_category_data?.max_participants || 0,
      branch_id: edit_category_data?.branch_id,
      branch_name: edit_category_data?.branch_name,
    },
    validationSchema: vendor_edit_category_validation_schema,

    onSubmit: async (values, { resetForm }) => {
      setUpdateLoading(true);
      const formData = new FormData();

      // Append all text fields to FormData
      Object.keys(values).forEach((key) => {
        if (
          key !== "academy_sub_images" &&
          key !== "new_images" &&
          key !== "amenityInput" &&
          key !== "removed_images"
        ) {
          if (
            (key === "amenities" || key === "available_days") &&
            Array.isArray(values[key])
          ) {
            formData.append(key, JSON.stringify(values[key]));
          } else {
            formData.append(key, values[key]);
          }
        }
      });

      const existingImages = values.academy_sub_images.filter(
        (url) => !values.removed_images.includes(url)
      );

      // This is critical - send ALL existing images that should be kept
      formData.append("existing_images", JSON.stringify(existingImages));

      // Append new image files
      if (values.new_images.length > 0) {
        values.new_images.forEach((file) => {
          formData.append("academy_sub_images", file);
        });
      }

      try {
        const response = await vendor_category_update(formData);
        if (response.statusCode === 201) {
          console.log("update response", response);
          setUpdateLoading(false);

          // Show success toast
          toastSuccess(
            response.message || "Academic details updated successfully"
          );

          // Navigate after a short delay to allow toast to be seen
          setTimeout(() => {
            navigate("/vendor/category");
          }, 2000);
        } else {
          setUpdateLoading(false);
          toastError(response.message || "Failed to update academic details");
        }
      } catch (error) {
        setUpdateLoading(false);
        console.error(
          "Error updating academic details:",
          error.response?.data?.message || error.message
        );
        toastError(
          error.response?.data?.message || "Failed to update academic details"
        );
      }
    },
  });

  // Effect to handle pre-selected city ID
  useEffect(() => {
    // console.log('edit_category_data',edit_category_data.city_id)
    if (edit_category_data?.city_id) {
      const selectedCity = cities.find(
        (city) => city._id === edit_category_data?.city_id
      );

      if (selectedCity) {
        // Update formik values with the selected city
        category_formik.setFieldValue("city_id", selectedCity?.id);
        category_formik.setFieldValue("city", selectedCity?.id);
        // category_formik.setFieldValue("city_name", selectedCity.name);

        // Fetch localities for the selected city
        fetchLocalities(edit_category_data?.city_id);
      }
    }
  }, [edit_category_data, cities]);

  // Branch

  const { branchList } = useSelector((state) => state.vendor);
  useEffect(() => {
    if (!user) return;

    const formData = new FormData();
    formData.append("vendor_id", user?.vendor_id);
    dispatch(vendor_list_branch(formData));
  }, [user]);

  // Function to fetch localities
  const fetchLocalities = async (cityId) => {
    try {
      const res = await locality_list({
        city_id: cityId,
      });
      setLocality(res?.data || []);
    } catch (error) {
      console.error("Error fetching locality:", error);
      setLocality([]);
    }
  };

  useEffect(() => {
    // console.log('edit_category_data',edit_category_data.city_id)
    if (edit_category_data?.locality) {
      const selectedLocality = locality.find(
        (loc) => loc._id === edit_category_data?.locality
      );
      console.log("selectedLocality", selectedLocality);
      if (selectedLocality) {
        // Update formik values with the selected city
        category_formik.setFieldValue(
          "locality_name",
          selectedLocality?.locality_name
        );
        category_formik.setFieldValue("locality", selectedLocality?._id);
      }
    }
  }, [locality]);

  useEffect(() => {
    if (edit_category_data?.academy_image) {
      setAcademyPreviewImage({
        file: null,
        preview: edit_category_data.academy_image, // string URL
      });
      category_formik.setFieldValue(
        "academy_image",
        edit_category_data.academy_image
      );
    }
  }, [edit_category_data]);

  // loader component - centered with full width
  const Loader = () => (
    <div
      className="w-100 d-flex justify-content-center align-items-center"
      style={{ minHeight: "300px" }}
    >
      <div className="text-center">
        <div
          className="spinner-border text-primary"
          role="status"
          style={{ width: "3rem", height: "3rem" }}
        >
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading...</p>
      </div>
    </div>
  );

  const textareaRef = useRef(null);

  const handleInput = (e) => {
    const textarea = e.target;
    textarea.style.height = "auto"; // reset height
    textarea.style.height = Math.min(textarea.scrollHeight, 250) + "px"; // max 250px
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 250) + "px";
    }
  }, [category_formik.values.description]);

  const renderContent = () => {
    if (loading) {
      return <Loader />;
    } else if (edit_category_data) {
      return (
        <form onSubmit={category_formik.handleSubmit} className="mt-5">
          {/* academy preview image */}
          <div>
            <div className="mb-3 row align-items-start">
              <label
                className="col-xl-3 col-lg-4 col-md-4 col-form-label fw-semibold"
                style={{ fontSize: "14px" }}
              >
                Academy Image<span className="text-danger">*</span>
              </label>
              <div className="col-xl-7 col-lg-8 col-md-7">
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
                        className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 px-2 py-1"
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
                      <span className="text-primary small">Upload Image</span>
                      <input
                        multiple={false}
                        type="file"
                        accept="image/*"
                        onChange={handleacademyImageUpload}
                        style={{ display: "none" }}
                      />
                    </label>
                  )}
                </div>
                {/* <div className="text-muted small mt-2">Upload an image (required)</div> */}

                {/* If using formik, add error handling here */}
                {category_formik.touched.academy_image &&
                  category_formik.errors.academy_image && (
                    <div className="text-danger mt-1 small">
                      {category_formik.errors.academy_image}
                    </div>
                  )}
              </div>
            </div>
            {/* Branch */}

            <div className="mb-3 row align-items-center">
              <label
                className="col-xl-3 col-lg-4 col-md-4 col-form-label fw-semibold"
                style={{ fontSize: "14px" }}
              >
                Branch<span className="text-danger">*</span>
              </label>
              <div className="col-xl-7 col-lg-8 col-md-7">
                <select
                  className="form-select p-2"
                  style={{
                    borderRadius: "5px",
                    fontSize: "14px",
                  }}
                  name="branch_id"
                  value={category_formik.values.branch_id}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    category_formik.setFieldValue("branch_id", selectedId);
                  }}
                >
                  <option disabled value="">
                    Select Branch
                  </option>
                  {branchList?.map((branch, index) => (
                    <option key={index} value={branch._id}>
                      {branch.branch_name}
                    </option>
                  ))}
                  {!branchList?.some(
                    (b) => b._id === category_formik.values.branch_id
                  ) &&
                    category_formik.values.branch_name && (
                      <option value={category_formik.values.branch_id} disabled>
                        {category_formik.values.branch_name} (Deleted)
                      </option>
                    )}
                </select>
                {category_formik.touched.locality &&
                  category_formik.errors.locality && (
                    <div className="invalid-feedback">
                      {category_formik.errors.locality}
                    </div>
                  )}
              </div>
            </div>
            {/* End of branch */}
            <div className="row mb-3">
              <div className="col-xl-3 col-lg-4 col-md-4">
                <label
                  className="col-md-3 col-form-label fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Description{" "}
                </label>
              </div>
              <div className="col-xl-7 col-lg-8 col-md-7">
                <textarea
                  ref={textareaRef}
                  style={{
                    borderRadius: "5px",
                    fontSize: "14px",
                    overflowY: "auto", // scroll after 250px
                    resize: "none",
                  }}
                  name="description"
                  className="form-control"
                  rows="1"
                  value={category_formik.values.description}
                  onChange={(e) => {
                    category_formik.handleChange(e);
                    handleInput(e);
                  }}
                  onBlur={category_formik.handleBlur}
                />

                {category_formik.touched.description &&
                  category_formik.errors.description && (
                    <div className="text-danger small mt-1">
                      {category_formik.errors.description}
                    </div>
                  )}
              </div>
            </div>

            <div className="mb-3 row align-items-start">
              <label
                className="col-xl-3 col-lg-4 col-md-4 col-form-label fw-semibold"
                style={{ fontSize: "14px" }}
              >
                Amenities <span className="text-danger">*</span>
              </label>
              <div className="col-xl-7 col-lg-8 col-md-7">
                <div className="input-group mb-2">
                  <input
                    type="text"
                    name="amenityInput" // Add this name attribute
                    className="form-control rounded-start-2"
                    placeholder="Enter Amenity"
                    value={category_formik.values.amenityInput || ""}
                    onChange={category_formik.handleChange}
                    onBlur={category_formik.handleBlur}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addAmenity();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn py-2  rounded-end-2"
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      padding: "10px 15px",
                      backgroundColor: "#06103B",
                      color: "white",
                      border: "none",

                      cursor: "pointer",
                    }}
                    onClick={addAmenity}
                  >
                    Add
                  </button>
                </div>

                {/* Show amenities */}
                {category_formik.values.amenities
                  // ?.split(",")
                  .filter((a) => a.trim() !== "").length > 0 && (
                  <div className="d-flex gap-2 flex-wrap mt-2">
                    {category_formik.values.amenities
                      // ?.split(",")
                      .filter((a) => a.trim() !== "")
                      .map((amenity, idx) => (
                        <div
                          key={idx}
                          className="badge bg-light text-dark p-2 d-flex align-items-center"
                        >
                          <span>{amenity}</span>
                          <button
                            type="button"
                            className="btn btn-sm p-0 ms-2 text-danger"
                            onClick={() => removeAmenity(idx)}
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
                className="col-xl-3 col-lg-4 col-md-4 col-form-label fw-semibold"
                style={{ fontSize: "14px" }}
              >
                Number of Participants Allowed
                <span className="text-danger">*</span>
              </label>

              <div className="col-xl-7 col-lg-8 col-md-7">
                <input
                  style={{ borderRadius: "5px" }}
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
                    if (value === "") {
                      category_formik.setFieldValue("no_of_participants", "");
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
              </div>
            </div>

            {/* <div className="mb-3 row align-items-center">
              <label
                className="col-xl-3 col-lg-4 col-md-4 col-form-label fw-semibold"
                style={{ fontSize: "14px" }}
              >
                Day
              </label>
              <div className="col-xl-7 col-lg-8 col-md-7">
                <div className="d-inline-flex flex-wrap gap-3">
                  {days.map((day) => {
                    const isSelected = category_formik.values.available_days
                      ? category_formik.values.available_days.includes(day)
                      : false;

                    return (
                      <button
                        key={day}
                        type="button"
                        style={{
                          fontSize: "12px",
                          backgroundColor: isSelected ? "#170645" : "#f0f0f0", // primary blue vs. light gray
                          color: isSelected ? "white" : "#170645",
                          borderRadius: "5px",
                          padding: "6px 15px",
                          border: "none",
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          toggleDay(day);
                        }}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                {category_formik.touched.available_days &&
                  category_formik.errors.available_days && (
                    <div className="text-danger mt-1 small">
                      {category_formik.errors.available_days}
                    </div>
                  )}
              </div>
            </div> */}
            {/* end of days */}
            <div className="mb-3 row align-items-start">
              <label
                className="col-xl-3 col-lg-4 col-md-4 col-form-label fw-semibold"
                style={{ fontSize: "14px" }}
              >
                Add Preview Images <span className="text-danger">*</span>
              </label>
              <div className="col-xl-7 col-lg-8 col-md-7">
                <div
                  className="d-flex flex-row gap-3 overflow-x-auto pb-2"
                  style={{ minHeight: "120px" }}
                >
                  {/* Existing Images */}
                  {category_formik.values.academy_sub_images?.map(
                    (imageUrl, idx) => (
                      <div
                        key={`existing-${idx}`}
                        className="flex-shrink-0 position-relative"
                        style={{ width: "120px", height: "120px" }}
                      >
                        <div className="border rounded h-100 w-100 overflow-hidden">
                          <img
                            src={imageUrl}
                            alt={`Preview ${idx + 1}`}
                            className="w-100 h-100 object-cover"
                          />
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 p-1"
                          onClick={() => handleRemoveImage(idx, true)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )
                  )}

                  {previewImages.map((image, idx) => (
                    <div
                      key={`new-${idx}`}
                      className="flex-shrink-0 position-relative"
                      style={{ width: "120px", height: "120px" }}
                    >
                      <div className="border rounded h-100 w-100 overflow-hidden">
                        <img
                          src={image.preview}
                          alt={`New Preview ${idx + 1}`}
                          className="w-100 h-100 object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 px-2 py-1"
                        onClick={() => handleRemoveImage(idx, false)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}

                  {/* Upload Button */}
                  {category_formik.values.academy_sub_images.length +
                    category_formik.values.new_images.length <
                    MAX_IMAGES && (
                    <div
                      className="flex-shrink-0"
                      style={{ width: "120px", height: "120px" }}
                    >
                      <label
                        className="border rounded d-flex flex-column align-items-center justify-content-center h-100 w-100"
                        style={{
                          backgroundColor: "#F5F5FF",
                          cursor: "pointer",
                        }}
                      >
                        <Image size={24} className="text-primary mb-2" />
                        <span className="text-primary small">Upload Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          style={{ display: "none" }}
                          multiple={
                            MAX_IMAGES -
                              (category_formik.values.academy_sub_images
                                .length +
                                category_formik.values.new_images.length) >
                            1
                          }
                        />
                      </label>
                    </div>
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

            {/* Buttons */}
            {/* <div className="row">
              <div className="col-12">
                <div style={{ display: "flex", gap: "12px" }}>
                  <Button
                    type="submit"
                    disabled={updateLoading}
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
                    {updateLoading ? "Loading..." : "Update"}
                  </Button>
                  
                </div>
              </div>
            </div> */}
            {/* Buttons */}
            <div className="row">
              <div className="col-12">
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    justifyContent: "flex-start",
                  }}
                >
                  <Button
                    type="submit"
                    disabled={updateLoading}
                    style={{
                      padding: "10px 0",
                      width: "120px",
                      backgroundColor: "#06103B",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                      cursor: updateLoading ? "not-allowed" : "pointer",
                      opacity: updateLoading ? 0.6 : 1,
                    }}
                  >
                    {updateLoading ? "Loading..." : "Update"}
                  </Button>

                  <Button
                    type="button"
                    onClick={() => navigate("/vendor/category")}
                    style={{
                      padding: "10px 0",
                      width: "120px",
                      backgroundColor: "#6c757d",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = "#5a6268";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = "#6c757d";
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </form>
      );
    }
  };

  // put this inside your component
  const handleRemoveImage = (index, isExisting) => {
    if (isExisting) {
      // remove from existing (already saved in DB)
      const updatedExisting = [...category_formik.values.academy_sub_images];
      updatedExisting.splice(index, 1);
      category_formik.setFieldValue("academy_sub_images", updatedExisting);
    } else {
      // remove from new uploads
      const updatedPreviews = [...previewImages];
      const removed = updatedPreviews.splice(index, 1)[0]; // the removed preview
      setPreviewImages(updatedPreviews);

      const updatedFiles = [...category_formik.values.new_images];
      updatedFiles.splice(index, 1);
      category_formik.setFieldValue("new_images", updatedFiles);

      // revoke memory for preview
      if (removed?.preview) {
        URL.revokeObjectURL(removed.preview);
      }
    }
  };

  return (
    <>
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
              <div className="d-flex justify-content-between w-100 mb-3">
                <p className="fw-semibold fs-5">Edit Category</p>
                <div className="text-center">
                  <a
                    href="/vendor/category"
                    className="btn px-3 me-2 py-2"
                    style={{
                      color: "#000",
                      fontSize: "14px",
                    }}
                  >
                    <i className="fa-solid fa-arrow-left"></i> Back
                  </a>
                </div>
              </div>
              {renderContent()}
            </div>
          </div>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      {/* <style jsx>{`
        .form-label {
          font-size: 14px;
          font-weight: 500;
          color: #333;
        }

        .form-select,
        .form-control {
          border: 1px solid #ced4da;
          background-color: white;
          font-size: 14px;
        }

        .badge {
          font-weight: normal;
          font-size: 14px;
        }

        .day-btn {
          font-size: 12px !important;
          border: 1px solid #dee2e6;
        }

        .border-dashed {
          border-style: dashed !important;
          border-width: 1px !important;
          border-color: #aaa !important;
        }
      `}</style> */}
    </>
  );
};

export default Edit_Category;
