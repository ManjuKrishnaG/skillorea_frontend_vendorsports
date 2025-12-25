import React, { useState, useEffect } from "react";
import { Form, Button, Row, Col, InputGroup } from "react-bootstrap";
import { useFormik } from "formik";
import * as Yup from "yup";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { city_list, locality_list } from "../../api_services/apiConfig.js";
import { vendor_edit_branch } from "../../redux/slice/vendorSlice.js";
import { editValidationSchema } from "../../utils/vendor_validation_schema/validationSchema.js";
import { useAuth } from "../../hooks/authController.jsx";
import { MdOutlineMyLocation } from "react-icons/md";
import {
  toastError,
  toastSuccess,
} from "../../utils/vendor_validation_schema/toasters.js";

const EditBranch = () => {
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const toggleDay = (day) => {
    const currentDays = formik.values.available_days || [];
    let updatedDays;

    if (currentDays.includes(day)) {
      updatedDays = currentDays.filter((d) => d !== day);
    } else {
      updatedDays = [...currentDays, day];
    }

    formik.setFieldValue("available_days", updatedDays);
  };

  const [isToggled, setIsToggled] = useState(false);
  const [cities, setCities] = useState([]);
  const [localities, setLocalities] = useState([]);
  const [atBranch, setAtBranch] = useState(false);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locationError, setLocationError] = useState("");
  const toggleSidebar = () => setIsToggled(!isToggled);
  const { user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const branchDetails = location?.state?.branchDetails;
  console.log("Branch details", branchDetails);

  // Fetch cities on mount
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const stateRes = await city_list({ state_id: 35 });
        setCities(stateRes.data || []);
        console.log("stateRes", stateRes);
        const filteredCity = stateRes?.data?.filter(
          (ci) => ci.name === branchDetails?.city_name
        );
        formik.setFieldValue("city", filteredCity[0]?._id);
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    };
    fetchCities();
  }, []);

  // Fetch localities if city is prefilled
  useEffect(() => {
    if (branchDetails?.city_name && cities.length) {
      console.log("cities", cities);
      const initialCity = cities?.filter(
        (name) => name.name === branchDetails.city_name
      );
      if (initialCity?.length > 0) {
        fetchLocalities(initialCity[0]._id);
      }
    }
  }, [branchDetails?.city_name, cities]);

  // Initialize location if exists (but don't enable map)
  useEffect(() => {
    if (branchDetails?.latitude && branchDetails?.longitude) {
      setLatitude(branchDetails.latitude);
      setLongitude(branchDetails.longitude);
      formik.setFieldValue("latitude", branchDetails.latitude);
      formik.setFieldValue("longitude", branchDetails.longitude);
    }
  }, [branchDetails?.latitude, branchDetails?.longitude]);

  const fetchLocalities = async (cityId) => {
    try {
      const formData = new FormData();
      formData.append("city_id", cityId);
      const res = await locality_list(formData);
      console.log("REfndndS", res);
      setLocalities(res.data || []);
    } catch (error) {
      console.error("Error fetching localities:", error);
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

        console.log(
          `✅ Google Geolocation: Lat=${lat}, Lng=${lng}, Accuracy=${accuracy}m`
        );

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
          accuracyStatus =
            "Poor (IP-based) - Please drag marker to exact location";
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

    // Add search box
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

    map.addListener("bounds_changed", () => {
      searchBox.setBounds(map.getBounds());
    });

    const geocoder = new window.google.maps.Geocoder();

    // Helper function to update search box with address
    const updateSearchBoxWithAddress = (latitude, longitude) => {
      geocoder.geocode(
        { location: { lat: latitude, lng: longitude } },
        (results, status) => {
          if (status === "OK" && results[0]) {
            input.value = results[0].formatted_address;
          } else {
            input.value = `Lat: ${latitude.toFixed(
              6
            )}, Lng: ${longitude.toFixed(6)}`;
          }
        }
      );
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

      setLatitude(newLat);
      setLongitude(newLng);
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

  const convertTo24Hour = (time12h) => {
    if (!time12h) return "";

    if (!/AM|PM/i.test(time12h)) {
      return time12h;
    }

    const [time, modifier] = time12h.split(" ");
    let [hours, minutes] = time.split(":");

    if (modifier.toUpperCase() === "AM") {
      if (hours === "12") {
        hours = "00";
      }
    } else {
      if (hours !== "12") {
        hours = String(parseInt(hours, 10) + 12);
      }
    }

    return `${hours.padStart(2, "0")}:${minutes}`;
  };

  const validateTimes = (openTime, closeTime) => {
    if (!openTime || !closeTime) return true;

    const open24 = convertTo24Hour(openTime);
    const close24 = convertTo24Hour(closeTime);

    const [openHour, openMin] = open24.split(":").map(Number);
    const [closeHour, closeMin] = close24.split(":").map(Number);

    const openMinutes = openHour * 60 + openMin;
    const closeMinutes = closeHour * 60 + closeMin;

    return openMinutes < closeMinutes;
  };

  const handleTimeChange = (fieldName, value) => {
    formik.setFieldValue(fieldName, value);
  };

  const { editBranchLoading } = useSelector((state) => state.vendor);

  const formatToAmPm = (time) => {
    if (!time) return "";

    if (/AM|PM/i.test(time)) {
      let [timePart, modifier] = time.split(" ");
      let [h, m] = timePart.split(":");
      h = h.padStart(2, "0");
      return `${h}:${m} ${modifier.toUpperCase()}`;
    }

    let [hours, minutes] = time.split(":");
    hours = parseInt(hours, 10);
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
  };

  const formik = useFormik({
    initialValues: {
      branch_id: branchDetails?._id || "",
      branch_name: branchDetails?.branch_name || "",
      mobile_number: branchDetails?.mobile_number || "",
      address: branchDetails?.address || "",
      city: branchDetails?.city_id || "",
      city_name: branchDetails?.city_name || "",
      locality: "",
      locality_name: branchDetails?.locality_name || "",
      state: "674556541b5a66fae59e1125" || "",
      pincode: branchDetails?.pincode || "",
      open_time: branchDetails?.open_time || "",
      close_time: branchDetails?.close_time || "",
      available_days: branchDetails?.available_days || [],
      latitude: branchDetails?.latitude || "",
      longitude: branchDetails?.longitude || "",
    },
    validationSchema: editValidationSchema,
    onSubmit: async (values) => {
      if (!validateTimes(values.open_time, values.close_time)) {
        toastError("Close time must be after open time");
        return;
      }
      const payload = {
        ...values,
        open_time: formatToAmPm(values.open_time),
        close_time: formatToAmPm(values.close_time),
        vendor_id: user?.vendor_id,
      };
      const response = await dispatch(vendor_edit_branch(payload));
      console.log("response", response);
      if (vendor_edit_branch.fulfilled.match(response)) {
        toastSuccess(response.payload.message || "Branch updated successfully");
        setTimeout(() => {
          navigate(-1);
        }, 2000);
      } else if (vendor_edit_branch.rejected.match(response)) {
        toastError(response.payload.message || "Failed to update branch");
      }
    },
  });

  useEffect(() => {
    if (branchDetails?.locality_name && localities.length > 0) {
      const foundLocality = localities.find(
        (loc) =>
          loc.locality_name.toLowerCase() ===
          branchDetails.locality_name.toLowerCase()
      );
      if (foundLocality) {
        formik.setFieldValue("locality", foundLocality._id);
        formik.setFieldValue("locality_name", foundLocality.locality_name);
      }
    }
  }, [localities, branchDetails?.locality_name]);

  const handleInput = (e) => {
    e.target.style.height = "auto";
    e.target.style.height = e.target.scrollHeight + "px";
  };

  return (
    <div className="dashboard">
      <Navbar toggleSidebar={toggleSidebar} />
      <div id="wrapper" className={isToggled ? "toggled" : ""}>
        <Std_Sidebar isToggled={isToggled} />
        <div className="container mt-5">
          <div className="form-container mb-3">
            <div className="d-flex justify-content-between mb-3">
              <h5 className="form-title fw-semibold">Edit Branch</h5>
              <Link
                to="/branches"
                className="px-3 me-2 py-2 fw-semibold text-decoration-none"
                style={{
                  color: "#070759",
                  fontSize: "14px",
                }}
              >
                <i className="fa-solid fa-arrow-left me-2"></i>Back
              </Link>
            </div>

            <Form onSubmit={formik.handleSubmit}>
              {/* Branch Name */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Branch Name <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Control
                    type="text"
                    name="branch_name"
                    value={formik.values.branch_name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    isInvalid={
                      formik.touched.branch_name && !!formik.errors.branch_name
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
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Phone Number <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <InputGroup>
                    <InputGroup.Text
                      className="bg-white align-items-center"
                      style={{
                        fontSize: "1rem",
                        padding: "0.375rem .75rem",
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
                      style={{
                        borderTopRightRadius: "5px",
                        borderBottomRightRadius: "5px",
                      }}
                      value={formik.values.mobile_number}
                      onChange={(e) => {
                        if (/^\d*$/.test(e.target.value)) {
                          formik.setFieldValue("mobile_number", e.target.value);
                        }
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

              {/* Address */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Address <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Control
                    as="textarea"
                    name="address"
                    value={formik.values.address}
                    onChange={(e) => {
                      formik.handleChange(e);
                      handleInput(e);
                    }}
                    onBlur={formik.handleBlur}
                    style={{
                      borderRadius: "5px",
                      height: "20px",
                      maxHeight: "250px",
                      overflowY: "auto",
                      resize: "none",
                      scrollbarWidth: "none",
                    }}
                    isInvalid={
                      formik.touched.address && !!formik.errors.address
                    }
                  />
                  <Form.Control.Feedback type="invalid">
                    {formik.errors.address}
                  </Form.Control.Feedback>
                </Col>
              </Form.Group>

              {/* City Dropdown */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  City <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Select
                    name="city_id"
                    value={formik.values.city}
                    style={{
                      borderRadius: "5px",
                    }}
                    onChange={async (e) => {
                      const selectedId = e.target.value;
                      const selectedCity = cities.find(
                        (c) => String(c.id) === String(selectedId)
                      );
                      formik.setFieldValue("city", selectedCity?._id || "");
                      formik.setFieldValue(
                        "city_name",
                        selectedCity?.name || ""
                      );
                      formik.setFieldValue("locality", "");
                      await fetchLocalities(selectedCity?._id);
                    }}
                  >
                    <option value="">{formik.values.city_name}</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {formik.errors.city_id}
                  </Form.Control.Feedback>
                </Col>
              </Form.Group>

              {/* Locality Dropdown */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Locality <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Select
                    name="locality"
                    value={formik.values.locality || ""}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      const selectedLoc = localities.find(
                        (l) => String(l._id) === String(selectedId)
                      );
                      formik.setFieldValue("locality", selectedLoc?._id || "");
                      formik.setFieldValue(
                        "locality_name",
                        selectedLoc?.locality_name || ""
                      );
                    }}
                  >
                    <option value="">
                      {formik.values.locality_name || "Select Locality"}
                    </option>
                    {localities.map((l) => (
                      <option key={l._id} value={l._id}>
                        {l.locality_name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {formik.errors.locality}
                  </Form.Control.Feedback>
                </Col>
              </Form.Group>

              {/* Pin Code */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Pin Code <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Control
                    type="text"
                    name="pincode"
                    value={formik.values.pincode}
                    onChange={(e) => {
                      if (/^\d*$/.test(e.target.value)) {
                        formik.setFieldValue("pincode", e.target.value);
                      }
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

              {/* State */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  State <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Control
                    type="text"
                    name="state"
                    value="Tamilnadu"
                    readOnly
                    onBlur={formik.handleBlur}
                    isInvalid={formik.touched.state && !!formik.errors.state}
                  />
                  <Form.Control.Feedback type="invalid">
                    {formik.errors.state}
                  </Form.Control.Feedback>
                </Col>
              </Form.Group>

              {/* Open Time */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Open Time <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Control
                    type="time"
                    style={{
                      borderRadius: "5px",
                    }}
                    name="open_time"
                    value={
                      formik.values.open_time
                        ? convertTo24Hour(formik.values.open_time)
                        : ""
                    }
                    onChange={(e) =>
                      handleTimeChange("open_time", e.target.value)
                    }
                    onBlur={formik.handleBlur}
                    isInvalid={
                      formik.touched.open_time && !!formik.errors.open_time
                    }
                  />
                  <Form.Control.Feedback type="invalid">
                    {formik.errors.open_time}
                  </Form.Control.Feedback>
                </Col>
              </Form.Group>

              {/* Close Time */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Close Time <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Control
                    type="time"
                    style={{
                      borderRadius: "5px",
                    }}
                    name="close_time"
                    value={
                      formik.values.close_time
                        ? convertTo24Hour(formik.values.close_time)
                        : ""
                    }
                    onChange={(e) =>
                      handleTimeChange("close_time", e.target.value)
                    }
                    onBlur={formik.handleBlur}
                    isInvalid={
                      formik.touched.close_time && !!formik.errors.close_time
                    }
                  />
                  <Form.Control.Feedback type="invalid">
                    {formik.errors.close_time}
                  </Form.Control.Feedback>
                </Col>
              </Form.Group>

              {/* Available Days */}
              <Form.Group as={Row} className="mb-3">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Available Days <span className="text-danger">*</span>
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <div className="d-inline-flex flex-wrap gap-3">
                    {days.map((day) => {
                      const isSelected = formik.values.available_days
                        ? formik.values.available_days.includes(day)
                        : false;

                      return (
                        <button
                          key={day}
                          type="button"
                          style={{
                            fontSize: "12px",
                            backgroundColor: isSelected ? "#170645" : "#f0f0f0",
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
                  {formik.touched.available_days &&
                    formik.errors.available_days && (
                      <div className="text-danger mt-1 small">
                        {formik.errors.available_days}
                      </div>
                    )}
                </Col>
              </Form.Group>

              {/* Get My Location Switch */}
              <Form.Group as={Row} className="mb-3 align-items-center">
                <Form.Label
                  column
                  sm={2}
                  className="fw-semibold"
                  style={{ fontSize: "14px" }}
                >
                  Get My Current Location
                </Form.Label>
                <Col sm={1}>:</Col>
                <Col sm={6}>
                  <Form.Check
                    type="switch"
                    label={atBranch ? "Enabled" : "Disabled"}
                    checked={atBranch}
                    onChange={() => {
                      const next = !atBranch;
                      setAtBranch(next);
                      if (next) {
                        // If we already have coordinates, show them on map
                        if (latitude && longitude) {
                          setTimeout(() => {
                            if (window.google && window.google.maps) {
                              initMap(latitude, longitude, 50);
                            }
                          }, 100);
                        } else {
                          // Otherwise fetch current location
                          getCurrentLocation();
                        }
                      } else {
                        setLocationError("");
                      }
                    }}
                  />
                  {locationError && (
                    <div
                      className="text-muted mt-1"
                      style={{ fontSize: "13px" }}
                    >
                      {locationError}
                    </div>
                  )}
                </Col>
              </Form.Group>

              {/* Location Display - Always show if lat/long exists */}

              {/* Location Display - HIDDEN */}
              {latitude && longitude && (
                <div style={{ display: "none" }}>
                  <Form.Group as={Row} className="mb-3">
                    <Form.Label
                      column
                      sm={2}
                      className="fw-semibold"
                      style={{ fontSize: "14px" }}
                    >
                      Location (Lat, Lng)
                    </Form.Label>
                    <Col sm={1}>:</Col>
                    <Col sm={6}>
                      <Form.Control
                        type="text"
                        readOnly
                        value={`Lat: ${latitude}, Lng: ${longitude}`}
                        style={{
                          borderRadius: "5px",
                          backgroundColor: "#f8f9fa",
                        }}
                      />
                    </Col>
                  </Form.Group>
                </div>
              )}

              {/* Map - Show only when enabled */}
              {atBranch && (
                <Form.Group as={Row} className="mb-4">
                  <Col sm={2}></Col>
                  <Col sm={1}></Col>
                  <Col sm={9}>
                    <div
                      style={{
                        height: "350px",
                        width: "100%",
                        borderRadius: "10px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        id="map"
                        style={{ height: "100%", width: "100%" }}
                      ></div>
                    </div>
                  </Col>
                </Form.Group>
              )}

              {/* Buttons */}
              <div className="mt-4 d-flex gap-3">
                <Button
                  type="submit"
                  style={{
                    padding: "10px 0",
                    width: "120px",
                    backgroundColor: "#06103B",
                    color: "white",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                  disabled={editBranchLoading}
                >
                  {editBranchLoading ? "Loading..." : "Update"}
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
                  type="button"
                  variant="secondary"
                  onClick={formik.handleReset}
                >
                  Reset
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditBranch;
