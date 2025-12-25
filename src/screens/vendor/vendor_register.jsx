import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import "bootstrap/dist/css/bootstrap.min.css";
import Vendor from "../../assets/images/auth_images/vendor.png";
import Rocket from "../../assets/images/auth_images/rocket.png";
import New_Logo from "../../assets/images/logos/new_logo.png";
import "../../styles/auth.css";
import {
  FaBuilding,
  FaMapMarkerAlt,
  FaUserLock,
  FaUserCheck,
} from "react-icons/fa";
import { useFormik } from "formik";
import { vendor_registration_validation_schema } from "../../utils/vendor_validation_schema/validationSchema";
import {
  register_vendor_details,
  resend_email_otp_data,
  confirm_vendor,
} from "../../redux/slice/vendorSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  city_list,
  state_list,
  locality_list,
} from "../../api_services/apiConfig";
import { Eye, EyeOff } from "lucide-react";
import {
  toastError,
  toastSuccess,
} from "../../utils/vendor_validation_schema/toastUtils";
import { useNavigate } from "react-router-dom";
import { Button, Modal, Form, Row, Col } from "react-bootstrap";
const fadeIn = {
  hidden: { opacity: 0, y: 10 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1 },
  }),
};
function Vendor_Register() {
  const SERVICE_OPTIONS_MAP = {
  "Application": 1,
  "Website": 2,
  "Digital Marketing": 3
};
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [locality, setLocality] = useState([]);
  const [state, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);
  const prevStep = () => setStep(1);
  const [canResend, setCanResend] = useState(true);
  const [seconds, setSeconds] = useState(30);
  const [isverifying, setVerifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // States list

  useEffect(() => {
    const fetchValues = async () => {
      try {
        const state = await state_list({ country_id: 101 });
        setStates(state.data);
      } catch (error) {
        console.error("Error fetching state:", error);
      }
    };

    fetchValues();
  }, []);

  useEffect(() => {
    const fetchValues = async () => {
      try {
        const state = await city_list({ state_id: 35 });
        setCities(state.data);
      } catch (error) {
        console.error("Error fetching state:", error);
      }
    };

    fetchValues();
  }, []);

  const nextStep = () => {
    setShowPurposeModal(false); 
  // Validate current step fields before proceeding
  if (step === 1) {
    // Validate step 1 fields
    formik.validateForm().then((errors) => {
      const step1Fields = [
        "vendor_name",
        "email",
        "mobile_number",
        "password",
        "confirmPassword",
      ];

      const hasStep1Errors = step1Fields.some((field) => errors[field]);

      if (!hasStep1Errors) {
        setStep((prevStep) => prevStep + 1); // ✅ use functional update
      } else {
        // Manually touch all step 1 fields to show errors
        const touched = {};
        step1Fields.forEach((field) => (touched[field] = true));
        formik.setTouched(touched);
      }
    });
  } else if (step === 2) {
    // Validate step 2 fields
    formik.validateForm().then((errors) => {
      const step2Fields = [
        "academic_name",
        "city_name",
        "address",
        "locality",
        "pincode",
      ];

      const hasStep2Errors = step2Fields.some((field) => errors[field]);

      if (!hasStep2Errors) {
        setStep((prevStep) => prevStep + 1); // ✅ safe update
      } else {
        // Manually touch all step 2 fields to show errors
        const touched = {};
        step2Fields.forEach((field) => (touched[field] = true));
        formik.setTouched(touched);
      }
    });
  } else if (step === 3) {
    // Validate step 3 fields
    formik.validateForm().then((errors) => {
      const step3Fields = ["otp"];

      const hasStep3Errors = step3Fields.some((field) => errors[field]);

      if (!hasStep3Errors) {
        setStep((prevStep) => prevStep + 1); // ✅ consistent update
      } else {
        // Manually touch all step 3 fields to show errors
        const touched = {};
        step3Fields.forEach((field) => (touched[field] = true));
        formik.setTouched(touched);
      }
    });
  }
};


  // const nextStep = () => {
  //   // Validate current step fields before proceeding
  //   let errors = {};

  //   if (step === 1) {
  //     // Validate step 1 fields
  //     formik.validateForm().then((errors) => {
  //       const step1Fields = [
  //         "vendor_name",
  //         "email",
  //         "mobile_number",
  //         "password",
  //         "confirmPassword",
  //       ];

  //       const hasStep1Errors = step1Fields.some((field) => errors[field]);

  //       if (!hasStep1Errors) {
  //         setStep(step + 1);
  //       } else {
  //         // Manually touch all step 1 fields to show errors
  //         const touched = {};
  //         step1Fields.forEach((field) => (touched[field] = true));
  //         formik.setTouched(touched);
  //       }
  //     });
  //   } else if (step === 2) {
  //     // Validate step 2 fields
  //     formik.validateForm().then((errors) => {
  //       const step2Fields = [
  //         "academic_name",
  //         "city_name",
  //         "address",
  //         "locality",
  //         "pincode",
  //       ];

  //       const hasStep2Errors = step2Fields.some((field) => errors[field]);
  //       if (!hasStep2Errors) {
  //         setStep(step + 1);
  //       } else {
  //         // Manually touch all step 2 fields to show errors
  //         const touched = {};
  //         step2Fields.forEach((field) => (touched[field] = true));
  //         formik.setTouched(touched);
  //       }
  //     });
  //   } else if (step === 3) {
  //     formik.validateForm().then((errors) => {
  //       const step3Fields = ["otp"];

  //       const hasStep3Errors = step3Fields.some((field) => errors[field]);

  //       if (!hasStep3Errors) {
  //         setStep(step + 1);
  //       } else {
  //         // Manually touch all step 2 fields to show errors
  //         const touched = {};
  //         step3Fields.forEach((field) => (touched[field] = true));
  //         formik.setTouched(touched);
  //       }
  //     });
  //   }
  // };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.2 },
    }),
  };

  const form_values = {
    vendor_name: "Vendor Name",
    email: "E-mail Address",
    mobile_number: "Mobile Number",
    password: "Password",
    confirmPassword: "Confirm Password",
  };

  // Register Login Begins

  const formik = useFormik({
    initialValues: {
      vendor_name: "",
      email: "",
      password: "",
      confirmPassword: "",
      mobile_number: "",
      academic_name: "",
      country_id: "101",
      country_name: "India",
      state_id: "35",
      state_name: "Tamilnadu",
      city_id: "",
      city_name: "",
      address: "",
      pincode: "",
      locality: "",
      locality_name: "",
      service_options:null,
      vendor_status: 0,
    },
    validationSchema: vendor_registration_validation_schema,
    onSubmit: async (values, { resetForm }) => {

      setIsSubmitting(true); // Start loading
      try {
        const result = await dispatch(register_vendor_details(values));

        if (result.type.endsWith("/fulfilled")) {
          toastSuccess(result.payload?.message ||
            "Registration Successful, An OTP has been sent to your email. Please check your inbox.",
            "You have successfully registered as a vendor."
          );
          // navigate("/");
          nextStep();
          setCanResend(false)
          setSeconds(30)
        } else {
          toastError(result.payload?.message);
        }
      } catch (error) {
        console.error("Unexpected Error:", error);
        toastError("Unexpected Error", "Please try again later.");
      } finally {
        setIsSubmitting(false); // Stop loading
      }
    },
  });

  // otp verify phone number

  const handleChange = (index, value) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;

    // Create a new array with the updated value
    const newOtpValues = [...otpValues];
    newOtpValues[index] = value;
    setOtpValues(newOtpValues);

    // Auto-focus next input if current input is filled
    if (value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Move to previous input on backspace if current input is empty
    if (e.key === "Backspace" && otpValues[index] === "" && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();

    // Check if pasted content is a 6-digit number
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split("");
      setOtpValues(digits);
      inputRefs.current[5].focus();
    }
  };

  const verifyOtp = async () => {
    setVerifying(true);
    const otp = otpValues.join("");
    // Validate if complete 6-digit OTP was entered
    if (otp.length === 6) {
      try {
        const payload = {
          email: formik.values.email,
          confirmationCode: otp,
        };
        const response = await dispatch(confirm_vendor(payload));
        const data = response.payload;
        if (data.statusCode === 201) {
          toastSuccess(data.message);
          setVerifying(false);
          navigate("/vendor/login");
        } else {
          if (data.message) {
            toastError(data.message);
          } else if (data.error) {
            toastError(data.error);
          } else {
            toastError("something went wrong..!");
          }
          setVerifying(false);
        }
      } catch (error) {
        toastError("Unexpected Error", "Please try again later.");
        setVerifying(false);
      }
    } else {
      toastError("Please enter a complete 6-digit OTP.");
      setVerifying(false);
    }
  };

  useEffect(() => {
    // Only run countdown when seconds > 0
    if (seconds > 0) {
      const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
      return () => clearTimeout(timer);
    } else if (seconds === 0 && !canResend) {
      setCanResend(true);
    }
  }, [seconds, canResend]);

  const resendOTP = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!canResend) return;

    try {
      const payload = {
        email: formik.values.email,
        // email: 'vigneshwaran@cogniitec.com'
      };
      const response = await dispatch(resend_email_otp_data(payload));
      const data = response.payload;
      if (data.statusCode === 201) {
        toastSuccess(data.message);
        setSeconds(30);
        setCanResend(false);
      } else {
        toastError(data.message);
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const [showPurposeModal, setShowPurposeModal] = useState(true);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedPurpose, setSelectedPurpose] = useState("Application");

const handlePurposeSelect = (item) => {
  setSelectedPurpose(item); // Keep UI display value
  formik.setFieldValue("service_options", SERVICE_OPTIONS_MAP[item]); // Store numeric value
};

const handleContinueOrSkip = (action) => {
  setShowPurposeModal(false);
  
  if (action === 'skip') {
    formik.setFieldValue("service_options", 0); 
  }
  
  setShowRegisterModal(true);
};

  const handleRegisterOrCancel = () => {
    setShowRegisterModal(false);
  };


  return (
    <div
      className="d-flex align-items-center min-vh-100 w-100"
      style={{
        backgroundImage: `url(${Vendor})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="container-fluid">
        <div className="row justify-content-center align-items-center">
          {/* Left Side Image */}
          <motion.div
            className="col-md-6 d-lg-block d-md-none text-center"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <img
              src={Rocket}
              alt="Vendor Register"
              className="img-fluid"
              style={{
                maxWidth: "80%",
                maxHeight: "600px",
                objectFit: "contain",
              }}
            />
          </motion.div>

          {/* Right Side Form */}
          <motion.div
            className="col-md-6"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="card px-5 py-2 shadow-lg auth-card"
              style={{ maxWidth: "500px", borderRadius: "10px" }}
            >
              <div className="text-center mb-2">
                <img
                  src={New_Logo}
                  alt="Skillorea"
                  className="img-fluid"
                  style={{ maxWidth: "150px" }}
                />
              </div>

              {/* Step Tracker */}

              <div className="d-flex justify-content-between mb-3">
                <span
                  className={`step-circle ${step === 1 ? "active-step" : ""}`}
                >
                  <FaBuilding /> {/* Business Detail Icon */}
                </span>
                <span className="step-line"></span>
                <span
                  className={`step-circle ${step === 2 ? "active-step" : ""}`}
                >
                  <FaMapMarkerAlt /> {/* Address Detail Icon */}
                </span>
                <span className="step-line"></span>
                <span
                  className={`step-circle ${step === 3 ? "active-step" : ""}`}
                >
                  <FaUserCheck /> {/* Address Detail Icon */}
                </span>
              </div>

              <form onSubmit={formik.handleSubmit}>
                {step === 1 && (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeIn}
                  >
                    <p
                      className="text-start fw-semibold mb-1"
                      style={{ color: "#143658", fontSize: "16px" }}
                    >
                      Business Details
                    </p>
                    {Object.entries(form_values).map(([key, label], index) => (
                      <motion.div
                        className="mb-2 auth-form"
                        key={index}
                        variants={fadeIn}
                        custom={index + 1}
                      >
                        <label
                          className="form-label small"
                          style={{ color: "#143658" }}
                        >
                          {label}
                        </label>
                        {/* <div className="position-relative">
                          <input
                            type={
                              key === "password"
                                ? showPassword
                                  ? "text"
                                  : "password"
                                : key === "confirmPassword"
                                ? showConfirmPassword
                                  ? "text"
                                  : "password"
                                : key === "mobile_number"
                                ? "text"
                                : "text"
                            }
                            name={key}
                            className="form-control"
                            placeholder={`Enter ${label}`}
                            onChange={(e) => {
                              if (key === "vendor_name") {
                            const onlyLetters = e.target.value.replace(/[^a-zA-Z\s]/g, ''); // allows letters and spaces
                            formik.setFieldValue("vendor_name", onlyLetters);
                          } 

                              if (key === "mobile_number") {
                                const onlyNums = e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 10);
                                formik.setFieldValue("mobile_number", onlyNums);
                              } else {
                                formik.handleChange(e);
                              }
                            }}
                            onBlur={formik.handleBlur}
                            value={formik.values[key]}
                            maxLength={key === "mobile_number" ? 10 : key === "vendor_name" ? 50 : undefined}
                            
                          />
                          {(key === "password" ||
                            key === "confirmPassword") && (
                            <span
                              onClick={() =>
                                key === "password"
                                  ? setShowPassword(!showPassword)
                                  : setShowConfirmPassword(!showConfirmPassword)
                              }
                              style={{
                                position: "absolute",
                                right: "10px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                cursor: "pointer",
                                fontSize: "12px",
                                color: "#143658",
                              }}
                            >
                              {key === "password" ? (
                                showPassword ? (
                                  <EyeOff size={20} />
                                ) : (
                                  <Eye size={20} />
                                )
                              ) : showConfirmPassword ? (
                                <EyeOff size={20} />
                              ) : (
                                <Eye size={20} />
                              )}
                            </span>
                          )}
                        </div> */}

                        <div className="position-relative">
                          {key === "mobile_number" ? (
                            <div className="input-group">
                              <span
                                className="input-group-text bg-white rounded-start-3 align-items-center"
                                style={{ fontSize: "0.9rem" }}
                              >
                                <img
                                  src="/images/flag.png"
                                  className="me-1"
                                  style={{ width: "20px" }}
                                  alt=""
                                />
                                +91
                              </span>
                              <input
                                type="tel"
                                name={key}
                                className="form-control"
                                placeholder={`Enter ${label}`}
                                onChange={(e) => {
                                  const onlyNums = e.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 10);
                                  formik.setFieldValue(
                                    "mobile_number",
                                    onlyNums
                                  );
                                }}
                                onBlur={formik.handleBlur}
                                value={formik.values[key]}
                                maxLength={10}
                              />
                            </div>
                          ) : (
                            <>
                              <input
                                type={
                                  key === "password"
                                    ? showPassword
                                      ? "text"
                                      : "password"
                                    : key === "confirmPassword"
                                    ? showConfirmPassword
                                      ? "text"
                                      : "password"
                                    : "text"
                                }
                                name={key}
                                className="form-control"
                                placeholder={`Enter ${label}`}
                                onChange={(e) => {
                                  if (key === "vendor_name") {
                                    const onlyLetters = e.target.value.replace(
                                      /[^a-zA-Z\s]/g,
                                      ""
                                    );
                                    formik.setFieldValue(
                                      "vendor_name",
                                      onlyLetters
                                    );
                                  } else {
                                    formik.handleChange(e);
                                  }
                                }}
                                onBlur={formik.handleBlur}
                                value={formik.values[key]}
                                maxLength={
                                  key === "vendor_name" ? 50 : undefined
                                }
                              />

                              {(key === "password" ||
                                key === "confirmPassword") && (
                                <span
                                  onClick={() =>
                                    key === "password"
                                      ? setShowPassword(!showPassword)
                                      : setShowConfirmPassword(
                                          !showConfirmPassword
                                        )
                                  }
                                  style={{
                                    position: "absolute",
                                    right: "10px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    cursor: "pointer",
                                    fontSize: "16px",
                                    color: "#143658",
                                  }}
                                >
                                  {key === "password"
                                    ? showPassword
                                      ? "👁️"
                                      : "🙈"
                                    : showConfirmPassword
                                    ? "👁️"
                                    : "🙈"}
                                </span>
                              )}
                            </>
                          )}
                        </div>

                        {formik.touched[key] && formik.errors[key] && (
                          <div
                            className="mt-1"
                            style={{ fontSize: "12px", color: "red" }}
                          >
                            {formik.errors[key]}
                          </div>
                        )}
                      </motion.div>
                    ))}
                    <motion.div
                      className="d-flex align-items-center justify-content-between w-100 mt-3"
                      variants={fadeIn}
                      custom={5}
                    >
                      <span className="text-muted small">
                        <a href="/vendor/login" style={{ color: "#143658" }}>
                          Existing Logger?<strong> Sign In</strong>
                        </a>
                      </span>

                      <motion.button
                        className="btn btn-custom"
                        variants={fadeIn}
                        custom={5}
                        onClick={nextStep}
                        style={{ fontSize: "13px" }}
                      >
                        Next
                      </motion.button>
                    </motion.div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeIn}
                  >
                    <motion.p
                      className="text-start fw-semibold mb-1"
                      style={{ color: "#143658", fontSize: "16px" }}
                      variants={fadeIn}
                      custom={1}
                    >
                      Address Details
                    </motion.p>

                    {/* Academic Name */}
                    <motion.div
                      className="mb-2 auth-form"
                      variants={fadeIn}
                      custom={2}
                    >
                      <label
                        className="form-label small"
                        style={{ color: "#143658" }}
                      >
                        Academic Name
                      </label>
                      <input
                        type="text"
                        name="academic_name"
                        className="form-control"
                        placeholder="Enter your academic name"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.academic_name}
                      />
                      {formik.touched.academic_name &&
                        formik.errors.academic_name && (
                          <div className="small text-danger">
                            {formik.errors.academic_name}
                          </div>
                        )}
                    </motion.div>

                    {/* Address */}
                    <motion.div
                      className="mb-2 auth-form"
                      variants={fadeIn}
                      custom={3}
                    >
                      <label
                        className="form-label small"
                        style={{ color: "#143658" }}
                      >
                        Address
                      </label>
                      <textarea
                        className="form-control rounded-3"
                        name="address"
                        placeholder="Enter your Address"
                        rows="1"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.address}
                        style={{ border: "1px solid" }}
                      />
                      {formik.touched.address && formik.errors.address && (
                        <div className="small text-danger">
                          {formik.errors.address}
                        </div>
                      )}
                    </motion.div>

                    {/* Country */}
                    <motion.div
                      className="mb-2 auth-form"
                      variants={fadeIn}
                      custom={6}
                      style={{ display: "none" }}
                    >
                      <label
                        className="form-label small"
                        style={{ color: "#143658" }}
                      >
                        Country
                      </label>
                      <select
                        name="country_name"
                        className="form-control rounded-3"
                        style={{ border: "1px solid" }}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.country_name}
                      >
                        <option disabled value="India">
                          India
                        </option>
                      </select>
                      {formik.touched.country_name &&
                        formik.errors.country_name && (
                          <div className="small text-danger">
                            {formik.errors.country_name}
                            disabled
                          </div>
                        )}
                    </motion.div>

                    {/* State */}
                    <motion.div
                      className="mb-2 auth-form"
                      variants={fadeIn}
                      custom={5}
                      style={{ display: "none" }}
                    >
                      <label
                        className="form-label small"
                        style={{ color: "#143658" }}
                      >
                        State
                      </label>
                      <select
                        name="state_name"
                        className="form-control rounded-3"
                        style={{ border: "1px solid" }}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.state_name}
                      >
                        <option disabled value="Tamilnadu">
                          Tamilnadu
                        </option>
                      </select>
                      {formik.touched.state_name &&
                        formik.errors.state_name && (
                          <div className="small text-danger">
                            {formik.errors.state_name}
                          </div>
                        )}
                    </motion.div>

                    {/* City */}
                    <motion.div
                      className="mb-2 auth-form"
                      variants={fadeIn}
                      custom={4}
                    >
                      <label
                        className="form-label small"
                        style={{ color: "#143658" }}
                      >
                        City
                      </label>
                      <select
                        className="form-control"
                        name="city_id"
                        value={formik.values.city_id}
                        onChange={async (e) => {
                          const selectedId = e.target.value;
                          const selectedCity = cities.find(
                            (city) => city.id === selectedId
                          );

                          formik.setFieldValue(
                            "city_id",
                            selectedCity?.id || ""
                          );
                          formik.setFieldValue(
                            "city_name",
                            selectedCity?.name || ""
                          );
                          formik.setFieldValue("locality", ""); // Clear previous locality

                          try {
                            const res = await locality_list({
                              city_id: selectedCity?._id,
                            });
                            setLocality(res.data);
                          } catch (error) {
                            console.error("Error fetching locality:", error);
                          }
                        }}
                        onBlur={formik.handleBlur}
                      >
                        <option value="" disabled>
                          Select a city
                        </option>
                        {cities.map((city) => (
                          <option key={city._id} value={city.id}>
                            {city.name}
                          </option>
                        ))}
                      </select>
                      {formik.touched.city_id && formik.errors.city_id && (
                        <div className="small text-danger">
                          {formik.errors.city_id}
                        </div>
                      )}
                    </motion.div>

                    <motion.div
                      className="mb-2 auth-form"
                      variants={fadeIn}
                      custom={7}
                    >
                      <label
                        className="form-label small"
                        style={{ color: "#143658" }}
                      >
                        Locality
                      </label>
                      <select
                        className="form-control"
                        name="locality_name
                        "
                        value={formik.values.locality_name}
                        onChange={(e) => {
                          const selectedLocalityName = e.target.value;
                          const selectedLocality = locality.find(
                            (loc) => loc.locality_name === selectedLocalityName
                          );

                          formik.setFieldValue(
                            "locality",
                            selectedLocality?._id || ""
                          );

                          formik.setFieldValue(
                            "locality_name",
                            selectedLocality?.locality_name || ""
                          );

                          formik.setFieldValue(
                            "pincode",
                            selectedLocality?.pincode || ""
                          );
                        }}
                        onBlur={formik.handleBlur}
                      >
                        <option value="" disabled>
                          Select a Locality
                        </option>
                        {locality?.map((loc) => (
                          <option key={loc._id} value={loc.locality_name}>
                            {loc.locality_name}
                          </option>
                        ))}
                      </select>

                      {formik.touched.locality_name &&
                        formik.errors.locality_name && (
                          <div className="small text-danger">
                            {formik.errors.locality_name}
                          </div>
                        )}
                    </motion.div>

                    {/* Pincode */}
                    <motion.div
                      className="mb-2 auth-form"
                      variants={fadeIn}
                      custom={7}
                    >
                      <label
                        className="form-label small"
                        style={{ color: "#143658" }}
                      >
                        Pincode
                      </label>
                      <input
                        type="text"
                        name="pincode"
                        className="form-control"
                        placeholder="Enter Pincode"
                        maxLength={6}
                        onChange={(e) => {
                          const onlyNums = e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6);
                          formik.setFieldValue("pincode", onlyNums);
                        }}
                        onBlur={formik.handleBlur}
                        value={formik.values.pincode}
                      />

                      {formik.touched.pincode && formik.errors.pincode && (
                        <div className="small text-danger">
                          {formik.errors.pincode}
                        </div>
                      )}
                    </motion.div>

                    {/* Submit Button */}
                    <motion.div
                      className="d-flex justify-content-between"
                      variants={fadeIn}
                      custom={8}
                    >
                      <motion.button
                        className="btn btn-custom w-50 mt-2 me-2"
                        type="button"
                        style={{ fontSize: "13px" }}
                        variants={fadeIn}
                        custom={9}
                        onClick={prevStep}
                        disabled={isSubmitting}
                      >
                        Back
                      </motion.button>
                      {/* <motion.button
                        className="btn btn-custom w-50 mt-2"
                        type="submit"
                        style={{ fontSize: "13px" }}
                        variants={fadeIn}
                        custom={9}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Processing..." : "Register"}
                      </motion.button> */}
                      {/* Purpose Selection Modal */}
                      <Modal show={showPurposeModal} centered backdrop="static">
                        <Modal.Body className="text-center px-4 pt-4">
                          <img
                            src="/images/logo/logo.png"
                            alt="Logo"
                            height={40}
                          />
                          <h5 className="mt-3 fw-bold">
                            Select the services you need!
                          </h5>
                          {/* <p className="text-muted small mb-4">
                            Lorem ipsum dolor sit amet consectetur. Elementum
                            consectetur purus dolor eget orci mus.
                          </p> */}

                          {["Application", "Website", "Digital Marketing"].map(
                            (item, idx) => (
                              <motion.div
                                key={item}
                                className={`border rounded-3 py-2 px-3 mb-4 d-flex align-items-center justify-content-between ${
                                  selectedPurpose === item
                                    ? "border-primary bg-light"
                                    : ""
                                }`}
                                style={{ cursor: "pointer" }}
                                variants={fadeIn}
                                custom={idx + 1}
                                initial="hidden"
                                animate="visible"
                                onClick={() => handlePurposeSelect(item)}
                              >
                                <span>{item}</span>
                                <span
                                  style={{
                                    width: "18px",
                                    height: "18px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: "50%",
                                    border: `2px solid ${
                                      selectedPurpose === item
                                        ? "#0d6efd"
                                        : "#ccc"
                                    }`,
                                    backgroundColor:
                                      selectedPurpose === item
                                        ? "#0d6efd"
                                        : "#eee",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  {selectedPurpose === item && (
                                    <span
                                      style={{
                                        width: "8px",
                                        height: "8px",
                                        borderRadius: "50%",
                                        backgroundColor: "#fff",
                                      }}
                                    />
                                  )}
                                </span>
                              </motion.div>
                            )
                          )}

                          <div className="d-flex justify-content-between mt-3">
                            <Button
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
                              onClick={()=>handleContinueOrSkip('skip')}
                            >
                              Skip
                            </Button>
                            <Button
                              type="button"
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
                              onClick={()=>handleContinueOrSkip('continue')}
                            >
                              Continue
                            </Button>
                          </div>
                        </Modal.Body>
                      </Modal>

                      {/* Register Confirmation Modal */}
                      <Modal show={showRegisterModal} centered>
                        <Modal.Body className="text-center px-4 pt-4">
                          <img
                            src="/images/logo/logo.png"
                            alt="Logo"
                            height={40}
                          />
                          <h5 className="mt-3 fw-bold">
                            Are you sure wanna Register your Profile?
                          </h5>
                          <p className="text-muted small mb-4">
                            Please note, once you register, your data can’t be changed.
                          </p>

                          <div className="d-flex justify-content-between mt-3">
                            <Button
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
                              onClick={handleRegisterOrCancel}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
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
                             onClick={formik.handleSubmit}
                             disabled={isSubmitting}
                            >
                              Register
                            </Button>
                          </div>
                        </Modal.Body>
                      </Modal>

                      <motion.button
                        className="btn btn-custom w-50 mt-2"
                        type="button"
                        style={{ fontSize: "13px" }}
                        variants={fadeIn}
                        custom={9}
                        onClick={() => setShowPurposeModal(true)}
                      >
                        Register
                      </motion.button>
                    </motion.div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    c
                    initial="hidden"
                    animate="visible"
                    variants={fadeIn}
                  >
                    <motion.p
                      className="text-start fw-semibold mb-1"
                      style={{ color: "#143658", fontSize: "16px" }}
                      variants={fadeIn}
                      custom={1}
                    >
                      OTP Verification
                    </motion.p>

                    {/* Academic Name */}
                    <motion.div
                      className="mb-2 auth-form"
                      variants={fadeIn}
                      custom={2}
                    >
                      <label
                        className="form-label small"
                        style={{ color: "#143658" }}
                      >
                        Enter the 6-digit code sent to your Registered Phone
                        Number
                      </label>
                      {/* <input
                        type="text"
                        name="academic_name"
                        className="form-control"
                        placeholder="Enter your academic name"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.academic_name}
                      />
                      {formik.touched.academic_name &&
                        formik.errors.academic_name && (
                          <div className="small text-danger">
                            {formik.errors.academic_name}
                          </div>
                        )} */}

                      <Form>
                        <Row className="justify-content-center mb-3">
                          {otpValues.map((value, index) => (
                            <Col xs="auto" key={index}>
                              <Form.Control
                                type="text"
                                maxLength={1}
                                value={value}
                                onChange={(e) =>
                                  handleChange(index, e.target.value)
                                }
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                onPaste={index === 0 ? handlePaste : null}
                                ref={(el) => (inputRefs.current[index] = el)}
                                className="text-center"
                                style={{
                                  width: "45px",
                                  height: "45px",
                                  fontSize: "1.2rem",
                                }}
                                autoFocus={index === 0}
                              />
                            </Col>
                          ))}
                        </Row>
                        {/* <div className="text-center mt-3">
                              <p>Didn't receive the code? <a href="#" onClick={(e) => e.preventDefault()}>Resend</a></p>
                          </div> */}
                        <div className="text-center mt-3">
                          <p>
                            Didn't receive the code?{" "}
                            {canResend ? (
                              <span
                                onClick={resendOTP}
                                style={{ cursor: "pointer" }}
                              >
                                {isSubmitting ? "Loading..." : "Resend"}
                              </span>
                            ) : (
                              <span>Resend in {seconds} seconds</span>
                            )}
                          </p>
                        </div>
                      </Form>
                    </motion.div>

                    {/* Submit Button */}
                    <motion.div
                      className="d-flex justify-content-between"
                      variants={fadeIn}
                      custom={8}
                    >
                      <motion.Button
                        type="button"
                        variants={fadeIn}
                        custom={9}
                        style={{ fontSize: "13px" }}
                        className="btn w-100 btn-custom me-2"
                        onClick={verifyOtp}
                        disabled={isverifying}
                      >
                        {isverifying ? "Processing..." : "Verify"}
                      </motion.Button>
                    </motion.div>
                  </motion.div>
                )}
              </form>
              {/* Form Steps */}
            </motion.div>
          </motion.div>
        </div>
      </div>
      <style>
        {`
                .step-circle {
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    background: #ccc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    color: white;
                }
                .active-step {
                    background: #143658;
                }
                .step-line {
                    flex-grow: 1;
                    height: 0; /* Remove height */
                    border-bottom: 2px dashed #ccc; /* Dashed line */
                    margin: auto 10px;
                }
                    

              //  .btn-custom {
              //  border-radius: 8px !important; 
              //  font-weight: 600 !important;
                `}
      </style>
    </div>
  );
}

export default Vendor_Register;
