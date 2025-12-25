import React, { useEffect, useState } from "react";
import { Form, Button, Row, Col, InputGroup } from "react-bootstrap";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useFormik } from "formik";
import { MdOutlineMyLocation } from "react-icons/md";
import * as Yup from "yup";
import { vendor_create_branch } from "../../redux/slice/vendorSlice.js";
import {
  city_list,
  locality_list,
  state_list,
} from "../../api_services/apiConfig.js";
import { branchValidationSchema } from "../../utils/vendor_validation_schema/validationSchema.js";
import { useAuth } from "../../hooks/authController.jsx";
import {
  toastError,
  toastSuccess,
} from "../../utils/vendor_validation_schema/toasters.js";
import { useCurrentLocation } from "../../hooks/useCurrentLocation.jsx";

const AddBranches = () => {
  
  const [atBranch, setAtBranch] = useState(false);
const [latitude, setLatitude] = useState("");
const [longitude, setLongitude] = useState("");
const [locationError, setLocationError] = useState("");
  const navigate = useNavigate();
  const [isToggled, setIsToggled] = useState(false);
  const [cities, setCities] = useState([]);
  const [localities, setLocalities] = useState([]);
  const { user } = useAuth();
  const toggleSidebar = () => setIsToggled(!isToggled);
  const dispatch = useDispatch();
  const { branchListLoading, addBranchLoading } = useSelector(
    (state) => state.vendor
  );

  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const formik = useFormik({
    initialValues: {
      available_days: "",
      branch_name: "",
      mobile_number: "",
      address: "",
      locality: "",
      city: "",
      state: "674556541b5a66fae59e1125",
      pincode: "",
      open_time: "",
      close_time: "",
       latitude: "",   
  longitude: "",  
    },
    validationSchema: branchValidationSchema,
    onSubmit: async (values, { resetForm }) => {
      const open = values.open_time;
      const close = values.close_time;

      if (open && close && close <= open) {
        toastError("Close time must be later than open time");
        return;
      }
      const payload = {
        ...values,
        open_time: formatToAmPm(values.open_time),
        close_time: formatToAmPm(values.close_time),
        vendor_id: user?.vendor_id,
      };
      const response = await dispatch(vendor_create_branch(payload));
      if (vendor_create_branch.fulfilled.match(response)) {
        toastSuccess("Branch created successfully");
        resetForm();
        navigate("/branches");
      } else if (vendor_create_branch.rejected.match(response)) {
        toastError("Failed to create Branch");
      }
    },
  });

  const formatToAmPm = (time) => {
    if (!time) return "";
    let [hour, minute] = time.split(":");
    hour = parseInt(hour, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12; // Convert 0 -> 12
    return `${hour.toString().padStart(2, "0")}:${minute} ${ampm}`;
  };

  // Fetch cities
  useEffect(() => {
    const fetchValues = async () => {
      try {
        const state = await city_list({ state_id: 35 });
        setCities(state.data);
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    };
    fetchValues();
  }, []);

  const toggleDay = (day) => {
    const currentDays = formik.values.available_days || [];

    if (currentDays.includes(day)) {
      // Remove the day
      formik.setFieldValue(
        "available_days",
        currentDays.filter((d) => d !== day)
      );
    } else {
      // Add the day
      formik.setFieldValue("available_days", [...currentDays, day]);
    }
  };


const getCurrentLocation = async () => {
  if (!navigator.geolocation) {
    setLocationError("Geolocation not supported");
    return;
  }

  setLocationError("Getting your location...");

  try {
    console.log("🔍 Attempting Google Geolocation API...");
    
    // Use Google's Geolocation API (WiFi-based like Google Maps)
    const response = await fetch(
      `https://www.googleapis.com/geolocation/v1/geolocate?key=${GOOGLE_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          considerIp: true,
        }),
      }
    );

    console.log("📡 Google API Response Status:", response.status);

    if (response.ok) {
      const data = await response.json();
      console.log("📍 Google API Response:", data);
      
      const lat = data.location.lat;
      const lng = data.location.lng;
      const accuracy = data.accuracy;

      console.log(`✅ Google Geolocation: Lat=${lat}, Lng=${lng}, Accuracy=${accuracy}m`);

      setLatitude(lat);
      setLongitude(lng);
      formik.setFieldValue("latitude", lat);
      formik.setFieldValue("longitude", lng);

      let accuracyStatus = "";
      if (accuracy < 50) {
        accuracyStatus = "Excellent";
      } else if (accuracy < 200) {
        accuracyStatus = "Good";
      } else if (accuracy < 1000) {
        accuracyStatus = "Fair - Please adjust marker if needed";
      } else {
        accuracyStatus = "Poor (IP-based) - Please drag marker to exact location";
      }

      setLocationError(`📍 ${accuracyStatus} (±${Math.round(accuracy)}m)`);

      if (window.google && window.google.maps) {
        initMap(lat, lng, accuracy);
      } else {
        setTimeout(() => {
          if (window.google && window.google.maps) {
            initMap(lat, lng, accuracy);
          }
        }, 1000);
      }
    } else {
      const errorData = await response.json();
      console.error("❌ Google Geolocation API Error:", errorData);
      console.log("⚠️ Falling back to browser geolocation...");
      fallbackToNavigatorGeolocation();
    }
  } catch (error) {
    console.error("❌ Error with Google Geolocation:", error);
    console.log("⚠️ Falling back to browser geolocation...");
    fallbackToNavigatorGeolocation();
  }
};



const fallbackToNavigatorGeolocation = () => {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const accuracy = position.coords.accuracy;

      setLatitude(lat);
      setLongitude(lng);
      formik.setFieldValue("latitude", lat);
      formik.setFieldValue("longitude", lng);

      let accuracyStatus = "";
      if (accuracy < 50) {
        accuracyStatus = "Excellent";
      } else if (accuracy < 200) {
        accuracyStatus = "Good";
      } else if (accuracy < 1000) {
        accuracyStatus = "Fair - Please adjust marker";
      } else {
        accuracyStatus = "Poor - Please drag marker to exact location";
      }

      setLocationError(`📍 ${accuracyStatus} (±${Math.round(accuracy)}m)`);

      if (window.google && window.google.maps) {
        initMap(lat, lng, accuracy);
      }
    },
    (error) => {
      let errorMsg = "Unable to get location. ";
      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMsg += "Please enable location permissions.";
          break;
        case error.POSITION_UNAVAILABLE:
          errorMsg += "Location unavailable.";
          break;
        case error.TIMEOUT:
          errorMsg += "Request timed out.";
          break;
      }
      setLocationError(errorMsg);
    },
    {
      enableHighAccuracy: true,
      timeout: 20000,
      maximumAge: 0,
    }
  );
};




const initMap = (lat, lng, accuracy) => {
  const mapOptions = {
    center: { lat, lng },
    zoom: accuracy < 100 ? 17 : 15,
    mapTypeControl: true,
    streetViewControl: true,
    fullscreenControl: true,
    mapTypeId: "roadmap",
  };

  const map = new window.google.maps.Map(
    document.getElementById("map"),
    mapOptions
  );

  const marker = new window.google.maps.Marker({
    position: { lat, lng },
    map,
    draggable: true,
    title: "Drag to adjust your exact location",
    animation: window.google.maps.Animation.DROP,
  });

  // Show accuracy circle
  if (accuracy) {
    new window.google.maps.Circle({
      strokeColor: "#4285F4",
      strokeOpacity: 0.4,
      strokeWeight: 1,
      fillColor: "#4285F4",
      fillOpacity: 0.15,
      map,
      center: { lat, lng },
      radius: accuracy,
    });
  }

  // Add recenter button
  const controlDiv = document.createElement("div");
  controlDiv.style.cssText = `
    background: white;
    margin: 10px;
    padding: 8px 12px;
    border-radius: 4px;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    cursor: pointer;
    font-size: 14px;
  `;
  controlDiv.innerHTML = "📍 Recenter";

  map.controls[window.google.maps.ControlPosition.TOP_RIGHT].push(controlDiv);

  // Add search box - biased to current map view
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Search for a location...";
  input.style.cssText = `
    width: 300px;
    height: 40px;
    margin: 10px;
    padding: 0 12px;
    border: none;
    border-radius: 4px;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    font-size: 14px;
    outline: none;
  `;

  const searchBox = new window.google.maps.places.SearchBox(input);
  map.controls[window.google.maps.ControlPosition.TOP_LEFT].push(input);

  // Bias search results to whatever is currently visible on the map
  map.addListener("bounds_changed", () => {
    searchBox.setBounds(map.getBounds());
  });

  const geocoder = new window.google.maps.Geocoder();

  // Helper function to update search box with address
  const updateSearchBoxWithAddress = (latitude, longitude) => {
    geocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results, status) => {
      if (status === "OK" && results[0]) {
        input.value = results[0].formatted_address;
      } else {
        input.value = `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`;
      }
    });
  };

  // Initial address display
  updateSearchBoxWithAddress(lat, lng);

  // Handle recenter button click
  controlDiv.addEventListener("click", () => {
    map.setCenter({ lat, lng });
    marker.setPosition({ lat, lng });
    updateSearchBoxWithAddress(lat, lng);
    setLocationError("📍 Recentered");
  });

  // Handle marker drag
  marker.addListener("dragstart", () => {
    setLocationError("Adjusting location...");
  });

  marker.addListener("dragend", (event) => {
    const newLat = event.latLng.lat();
    const newLng = event.latLng.lng();

    formik.setFieldValue("latitude", newLat);
    formik.setFieldValue("longitude", newLng);
    
    updateSearchBoxWithAddress(newLat, newLng);
    setLocationError("📍 Location updated");
  });

  // Handle map clicks
  map.addListener("click", (event) => {
    const clickedLat = event.latLng.lat();
    const clickedLng = event.latLng.lng();

    marker.setPosition(event.latLng);
    setLatitude(clickedLat);
    setLongitude(clickedLng);
    formik.setFieldValue("latitude", clickedLat);
    formik.setFieldValue("longitude", clickedLng);

    updateSearchBoxWithAddress(clickedLat, clickedLng);
    setLocationError("📍 Location updated");
  });

  // Handle search box places changed
  searchBox.addListener("places_changed", () => {
    const places = searchBox.getPlaces();
    if (places.length === 0) return;

    const place = places[0];
    if (!place.geometry || !place.geometry.location) return;

    const searchLat = place.geometry.location.lat();
    const searchLng = place.geometry.location.lng();

    map.setCenter(place.geometry.location);
    map.setZoom(17);
    marker.setPosition(place.geometry.location);

    setLatitude(searchLat);
    setLongitude(searchLng);
    formik.setFieldValue("latitude", searchLat);
    formik.setFieldValue("longitude", searchLng);
    
    input.value = place.formatted_address || place.name;
    setLocationError("📍 Location set from search");
  });
};




  return (
    <div className="dashboard">
      <Navbar toggleSidebar={toggleSidebar} />
      <div id="wrapper" className={isToggled ? "toggled" : ""}>
        <Std_Sidebar isToggled={isToggled} />
        <div id="page-content-wrapper">
          <div className="container-fluid mt-5">
            <div className="form-container">
              <div className="d-flex justify-content-between mb-3">
                <h5 className="form-title fw-semibold">Add Branches</h5>
                
              </div>

              <Form onSubmit={formik.handleSubmit} className="row">
                <div className="col-xl-8 col-lg-9 col-md-12">
                  {/* Branch Name */}
                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      Branch Name
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7}>
                      <Form.Control
                        type="text"
                        name="branch_name"
                        style={{ borderRadius: "5px" }}
                        placeholder="Enter Branch Name"
                        value={formik.values.branch_name}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={
                          formik.touched.branch_name &&
                          !!formik.errors.branch_name
                        }
                      />
                      <Form.Control.Feedback type="invalid">
                        {formik.errors.branch_name}
                      </Form.Control.Feedback>
                    </Col>
                  </Form.Group>

                  {/* Phone Number */}
                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      Phone Number
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7}>
                      <InputGroup>
                        <InputGroup.Text
                          className="bg-white align-items-center"
                          style={{
                            fontSize: "1rem",
                            padding: "0.5rem 0.75rem",
                            borderTopLeftRadius: "5px",
                            borderBottomLeftRadius: "5px",
                          }}
                        >
                          <img
                            src="/assets/images/flag.png"
                            className="me-1"
                            style={{ width: "20px" }}
                            alt="flag"
                          />
                          +91
                        </InputGroup.Text>

                        <Form.Control
                          type="text"
                          name="mobile_number"
                          maxLength={10}
                          style={{
                            borderTopRightRadius: "5px",
                            borderBottomRightRadius: "5px",
                          }}
                          placeholder="Enter Phone Number"
                          value={formik.values.mobile_number}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9]/g, "");
                            formik.setFieldValue("mobile_number", val);
                          }}
                          onBlur={formik.handleBlur}
                          isInvalid={
                            formik.touched.mobile_number &&
                            !!formik.errors.mobile_number
                          }
                        />
                        <Form.Control.Feedback type="invalid">
                          {formik.errors.mobile_number}
                        </Form.Control.Feedback>
                      </InputGroup>
                    </Col>
                  </Form.Group>

                  {/* <div className="input-group">
                      <span
                        className="input-group-text bg-white align-items-center"
                        style={{ fontSize: "1rem", padding: "0.5rem 0.75rem" }}
                      >
                        <img
                          src="/assets/images/flag.png"
                          className="me-1"
                          style={{ width: "20px" }}
                          alt=""
                        />
                        +91
                      </span>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="Enter Mobile number"
                        name="student_mobile_number"
                        value={student_formik.values.student_mobile_number}
                        onChange={(e) => {
                          const digitsOnly = e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 10); // 10-digit max
                          student_formik.setFieldValue(
                            "student_mobile_number",
                            digitsOnly
                          );
                        }}
                        onBlur={student_formik.handleBlur}
                        maxLength={10}
                      />
                    </div> */}

                  {/* Address */}
                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      Address
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7}>
                      <Form.Control
                        as="textarea"
                        name="address"
                        placeholder="Enter Address"
                        value={formik.values.address}
                        style={{
                          borderRadius: "5px",
                          minHeight: "20px",
                          maxHeight: "200px",
                          overflowY: "auto",
                          resize: "none",
                          scrollbarWidth: "none",
                        }}
                        onChange={(e) => {
                          formik.handleChange(e);
                          // reset height properly
                          e.target.style.height = "inherit";
                          // expand until 200px
                          e.target.style.height =
                            Math.min(e.target.scrollHeight, 200) + "px";
                        }}
                        onBlur={formik.handleBlur}
                        isInvalid={
                          formik.touched.address && !!formik.errors.address
                        }
                      />

                      <Form.Control.Feedback type="invalid">
                        {formik.errors.address}
                      </Form.Control.Feedback>
                    </Col>
                  </Form.Group>

                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      State
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7}>
                      <Form.Control
                        type="text"
                        name="state"
                        placeholder="Enter State"
                        style={{ borderRadius: "5px" }}
                        value="Tamilnadu"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        readOnly
                        isInvalid={
                          formik.touched.state && !!formik.errors.state
                        }
                      />
                      <Form.Control.Feedback type="invalid">
                        {formik.errors.state}
                      </Form.Control.Feedback>
                    </Col>
                  </Form.Group>

                  {/* City Dropdown */}
                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      City
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7}>
                      <Form.Select
                        style={{
                          borderRadius: "5px",
                          fontSize: "14px",
                        }}
                        name="city"
                        value={formik.values.city}
                        onChange={async (e) => {
                          const selectedId = e.target.value;
                          formik.setFieldValue("city", selectedId);
                          formik.setFieldValue("locality", "");
                          formik.setFieldValue("pincode", "");
                          console.log(selectedId);
                          try {
                            const res = await locality_list({
                              city_id: selectedId,
                            });
                            setLocalities(res.data);
                          } catch (error) {
                            console.error("Error fetching locality:", error);
                          }
                        }}
                        onBlur={formik.handleBlur}
                        isInvalid={formik.touched.city && !!formik.errors.city}
                      >
                        <option value="">Select City</option>
                        {cities.map((city) => (
                          <option key={city._id} value={city._id}>
                            {city.name}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {formik.errors.city}
                      </Form.Control.Feedback>
                    </Col>
                  </Form.Group>

                  {/* Locality Dropdown */}
                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      Locality
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7}>
                      <Form.Select
                        style={{
                          borderRadius: "5px",
                          fontSize: "14px",
                        }}
                        name="locality"
                        value={formik.values.locality}
                        onChange={(e) => {
                          const selectedId = e.target.value;
                          const selectedLocality = localities.find(
                            (loc) => loc._id === selectedId
                          );

                          formik.setFieldValue(
                            "locality",
                            selectedLocality?._id || ""
                          );
                          // formik.setFieldValue(
                          //   "pincode",
                          //   selectedLocality?.pincode || ""
                          // );
                        }}
                        onBlur={formik.handleBlur}
                        isInvalid={
                          formik.touched.locality && !!formik.errors.locality
                        }
                      >
                        <option value="">Select Locality</option>
                        {localities.map((loc) => (
                          <option key={loc._id} value={loc._id}>
                            {loc.locality_name}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {formik.errors.locality}
                      </Form.Control.Feedback>
                    </Col>
                  </Form.Group>

                  {/* State */}

                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      Day
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7}>
                      <div className="d-inline-flex flex-wrap gap-1">
                        {days.map((day) => {
                          const isSelected = formik.values.available_days
                            ? formik.values?.available_days
                                ?.toString()
                                .split(",")
                                .includes(day)
                            : false;

                          return (
                            <button
                              key={day}
                              type="button"
                              style={{
                                fontSize: "12px",
                                backgroundColor: isSelected
                                  ? "#170645"
                                  : "#f0f0f0",
                                color: isSelected ? "white" : "#170645",
                                borderRadius: "5px",
                                padding: "6px 15px",
                                border: "none",
                                cursor: "pointer",
                              }}
                              onClick={() => toggleDay(day)}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                      {formik.touched.available_days &&
                        formik.errors.available_days && (
                          <Form.Control.Feedback
                            type="invalid"
                            className="d-block"
                          >
                            {formik.errors.available_days}
                          </Form.Control.Feedback>
                        )}
                    </Col>
                  </Form.Group>

                  {/* Pin Code */}
                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      Pin Code
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7}>
                      <Form.Control
                        type="text"
                        name="pincode"
                        maxLength={6}
                        placeholder="Enter Pincode"
                        style={{ borderRadius: "5px" }}
                        value={formik.values.pincode}
                        onChange={(e) => {
    const val = e.target.value.replace(/[^0-9]/g, ""); 
    formik.setFieldValue("pincode", val);
  }}
                        onBlur={formik.handleBlur}
                        isInvalid={
                          formik.touched.pincode && !!formik.errors.pincode
                        }
                      />
                      <Form.Control.Feedback type="invalid">
                        {formik.errors.pincode}
                      </Form.Control.Feedback>
                    </Col>
                  </Form.Group>

                  {/* Time Range */}
                  <Form.Group as={Row} className="mb-3 align-items-center">
                    <Form.Label
                      column
                      sm={4}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      Time
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={7} className="d-flex align-items-center gap-2">
                      <span>From</span>
                      <Form.Control
                        style={{
                          borderRadius: "5px",
                          fontSize: "14px",
                        }}
                        type="time"
                        name="open_time"
                        value={formik.values.open_time}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={
                          formik.touched.open_time && !!formik.errors.open_time
                        }
                      />
                      <span>To</span>
                      <Form.Control
                        style={{
                          borderRadius: "5px",
                          fontSize: "14px",
                        }}
                        type="time"
                        name="close_time"
                        value={formik.values.close_time}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={
                          formik.touched.close_time &&
                          !!formik.errors.close_time
                        }
                      />
                    </Col>
                  </Form.Group>
                 {/* Get My Location switch + Map */}
<Form.Group as={Row} className="mb-3 align-items-center">
  <Form.Label column sm={4} className="fw-semibold">
    Get My Current Location
  </Form.Label>
  <Col sm={1}>:</Col>
  <Col sm={7}>
    <Form.Check
      type="switch"
      label={atBranch ? "Enabled" : "Disabled"}
      checked={atBranch}
      onChange={() => {
        const next = !atBranch;
        setAtBranch(next);
        if (next) {
          getCurrentLocation(); // Fetch and load map
        } else {
          setLatitude("");
          setLongitude("");
          formik.setFieldValue("latitude", "");
          formik.setFieldValue("longitude", "");
        }
      }}
    />
    {locationError && <div className="text-danger">{locationError}</div>}
  </Col>
</Form.Group>

{atBranch && (
  <>
    {/* <Form.Group as={Row} className="mb-3">
      <Form.Label column sm={4} className="fw-semibold">
        Location (Lat, Lng)
      </Form.Label>
      <Col sm={1}>:</Col>
      <Col sm={7}>
        <Form.Control
          type="text"
          readOnly
          value={
            latitude && longitude
              ? `Lat: ${latitude}, Lng: ${longitude}`
              : ""
          }
        />
      </Col>
    </Form.Group> */}

    <div style={{ height: "350px", width: "100%", borderRadius: "10px" }}>
      <div id="map" style={{ height: "100%", width: "100%" }}></div>
    </div>
  </>
)}


                  {/* Submit & Reset */}
                  <div
                    className="mt-5"
                    style={{ display: "flex", gap: "12px" }}
                  >
                    <Button
                      type="submit"
                      disabled={branchListLoading}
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
                      {addBranchLoading ? "Submitting..." : "Submit"}
                    </Button>
                    {/* <Button
                  type="button"
                  onClick={formik.handleReset}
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
                >
                  Reset
                </Button> */}
                  </div>
                </div>
              </Form>
            </div>
          </div>
        </div>
      </div>
      <style>{`
      textarea {
      font-size: 14px !important;
      }
      `}</style>
    </div>
  );
};

export default AddBranches;
