import React, { useState } from "react";
import { motion } from "framer-motion";
import "bootstrap/dist/css/bootstrap.min.css";
import Vendor from "../../assets/images/auth_images/vendor.png";
import New_Logo from "../../assets/images/logos/new_logo.png";
import "../../styles/auth.css";
import { Link } from "react-router-dom";
import { Button, Placeholder } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import "react-datepicker/dist/react-datepicker.css";
import {
  validationSchema,
  vendor_registration_validation_schema,
} from "../../utils/vendor_validation_schema/validationSchema";
import {
  register_vendor_details,
  resend_email_otp_data,
  confirm_vendor,
  create_vendor_mou,
  vendor_get_otp,
  vendor_verify_otp,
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
import { useFormik } from "formik";
import DatePicker from "react-datepicker";
import { parse } from "date-fns";
import { BsFillPatchCheckFill } from "react-icons/bs";
import { FaSpinner } from "react-icons/fa";
function Vendor_Mou_Register() {
  // OTP States Start here
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState(Array(6).fill(""));

  const { previewOTPLoading, previewOTP, verifyOtpRejected, verifyOtpLoading } =
    useSelector((state) => state.vendor);

  const handleGetOtp = async () => {
    if (formik.values.mobile_number?.length === 10) {
      const formData = new FormData();
      formData.append("mobile_no", formik.values.mobile_number);
      const response = await dispatch(vendor_get_otp(formData));
      if (vendor_get_otp.fulfilled.match(response)) {
        toastSuccess("Otp sent successfully");
        setOtpSent(true);
      } else if (vendor_get_otp.rejected.match(response)) {
        toastError("Failed to send OTP");
      }
    } else {
      toastError("Enter correct mobile number");
    }
  };

  const handleOtpChange = (index, value) => {
    if (/^\d?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < otp.length - 1) {
        document.getElementById(`otp-input-${index + 1}`).focus();
      }
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-input-${index - 1}`).focus();
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.join("").length === 6) {
      const code = otp.join("");
      const formData = new FormData();
      formData.append("mobile_no", formik.values.mobile_number);
      formData.append("otp", code);
      const response = await dispatch(vendor_verify_otp(formData));
      if (vendor_verify_otp.fulfilled.match(response)) {
        setOtpVerified(true);
        toastSuccess("Otp Verified!");
      } else if (vendor_verify_otp.rejected.match(response)) {
        console.log(response);
        toastError(response?.payload?.message || "Failed to verify OTP");
      }
    }
  };
  // OTP States End here

  const [selected, setSelected] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [agreeTerms, setAgreeTerms] = useState(false);

  const location = useLocation();

  const motionEffect = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.2 },
    }),
  };

  const formState = location.state?.form;

  const initialValues = {
    date: formState?.date, // Current date in YYYY-MM-DD format
    organization: formState?.organization,
    academy_name: formState?.organization,
    signingAuthority_Name: formState?.signingAuthority_Name,
    vendor_name: formState?.Vendor_name,
    designation: formState?.designation,
    mobile_number: formState?.mobile_number,
    email: formState?.email,
    address: formState?.address,
    refered_by_name: formState?.refered_by_name,
  };

  const labelKeyMap = {
    Date: "date",
    // Organization: "organization",
    "Academy Name or Organization": "academy_name",
    // "Academy Name": "academy_name",
    "Signing Authority Name": "signingAuthority_Name",
    Designation: "designation",
    // "Vendor Name": "vendor_name",
    "Mobile Number": "mobile_number",
    "Email Address": "email",
    Address: "address",
    "Refered By Name": "refered_by_name",
  };

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values) => {
      if (!agreeTerms) {
        toastError("Please agree to the terms and conditions.");
        return;
      }

      setSelected(true);

      try {
        const parsedValues = { ...values };

        const dateKeys = ["date"]; // if you have more, add them here

        dateKeys.forEach((key) => {
          const date = new Date(parsedValues[key]);

          // Format as dd-MM-yyyy
          const day = String(date.getDate()).padStart(2, "0");
          const monthNumber = date.getMonth(); // 0-indexed
          const month = String(monthNumber + 1).padStart(2, "0");
          const year = date.getFullYear();
          parsedValues[key] = `${day}-${month}-${year}`;

          // Extract month name and year
          const monthNames = [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ];
          parsedValues.month = monthNames[monthNumber];
          parsedValues.year = year.toString();
          parsedValues.day = day;
          parsedValues.monthNumber = String(monthNumber);
        });
        console.log("parsed values", parsedValues);
        navigate("/login_mou_pdf", { state: parsedValues });
      } catch (error) {
        toastError("Something went wrong during registration");
      } finally {
        setSelected(false);
      }
    },
  });

  return (
    <div
      className="d-flex align-items-center min-vh-100 w-100"
      style={{
        backgroundImage: `url(${Vendor})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        overflowX: "hidden",
      }}
    >
      <div className="container">
        <div className="row justify-content-center align-items-center">
          <motion.div
            className="col-xl-6 col-lg-7 col-md-9 col-sm-12"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="card px-5 py-3 shadow-lg auth-card"
              style={{
                borderRadius: "10px",
              }}
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0, scale: 0.9 },
                visible: {
                  opacity: 1,
                  scale: 1,
                  transition: { delay: 0.2 },
                },
              }}
            >
              <motion.div
                initial="hidden"
                animate="visible"
                variants={motionEffect}
              >
                <Link
                  to="/login"
                  className="text-decoration-none fw-semibold"
                  style={{
                    // background: "",
                    color: "#1A004D",
                    fontSize: "14px",
                    borderRadius: "8px",
                  }}
                >
                  <i className="fa-solid fa-arrow-left me-1"></i> Back
                </Link>
                <div className="row justify-content-center">
                  <div className="col-md-12">
                    <div className="d-flex justify-content-center">
                      <img
                        src="/assets/images/logos/new_logo.png"
                        alt=""
                        className="logo"
                      />
                    </div>

                    <h5 className="text-center fw-bold mb-4">
                      MEMORANDUM OF UNDERSTANDING (MOU) Form
                    </h5>

                    <form
                      onSubmit={formik.handleSubmit}
                      style={{
                        overflowY: "scroll",
                        height: "70vh",
                        overflowX: "hidden",
                        scrollbarWidth: "none",
                      }}
                    >
                      {Object.entries(labelKeyMap).map(
                        ([label, key], index) => (
                          <motion.div
                            className="row mb-3"
                            key={index}
                            variants={motionEffect}
                            initial="hidden"
                            animate="visible"
                            custom={index}
                          >
                            <div className="col-4">
                              <label
                                className="form-label fw-semibold"
                                style={{ fontSize: "13px" }}
                              >
                                {key !== "refered_by_name" ? (
                                  <>
                                    {label}{" "}
                                    <span style={{ color: "red" }}>*</span>
                                  </>
                                ) : (
                                  label
                                )}
                              </label>
                            </div>
                            {/* <div className="col-8">
                              {key === "date" ? (
                                <DatePicker
                                  selected={
                                    formik.values[key]
                                      ? new Date(formik.values[key])
                                      : null
                                  }
                                  onChange={(date) =>
                                    formik.setFieldValue(key, date)
                                  }
                                  onBlur={() =>
                                    formik.setFieldTouched(key, true)
                                  }
                                  className={`form-control rounded-3 ${
                                    formik.errors[key] && formik.touched[key]
                                      ? "is-invalid"
                                      : ""
                                  }`}
                                  placeholderText="Select a date"
                                  dateFormat="dd-MM-yyyy"
                                />
                              ) : label === "Address" ? (
                                <textarea
                                  name={key}
                                  className={`form-control border border-dark-subtle rounded-3 ${
                                    formik.errors[key] && formik.touched[key]
                                      ? "is-invalid"
                                      : ""
                                  }`}
                                  placeholder={`Enter your ${label}`}
                                  value={formik.values[key]}
                                  onChange={formik.handleChange}
                                  onBlur={formik.handleBlur}
                                  rows={3}
                                />
                              ) : (
                                <input
                                  type={
                                    label === "Email Address"
                                      ? "email"
                                      : label === "Mobile Number"
                                      ? "tel"
                                      : "text"
                                  }
                                  placeholder={`Enter your ${label}`}
                                  name={key}
                                  className={`form-control border border-dark-subtle rounded-3 ${
                                    formik.errors[key] && formik.touched[key]
                                      ? "is-invalid"
                                      : ""
                                  }`}
                                  value={formik.values[key]}
                                  onChange={(e) => {
                                    const { value } = e.target;
                                    const alphabetOnlyFields = ["vendor_name"];

                                    if (key === "mobile_number") {
                                      let cleaned = value.replace(/\D/g, "");
                                      cleaned = cleaned.slice(0, 10);
                                      if (
                                        cleaned.length > 0 &&
                                        !/^[6-9]/.test(cleaned)
                                      )
                                        return;
                                      formik.setFieldValue(key, cleaned);
                                    } else if (
                                      alphabetOnlyFields.includes(key)
                                    ) {
                                      const alphabetOnly = value.replace(
                                        /[^a-zA-Z\s]/g,
                                        ""
                                      );
                                      formik.setFieldValue(key, alphabetOnly);
                                    } else {
                                      formik.handleChange(e);
                                    }
                                  }}
                                  onBlur={formik.handleBlur}
                                />
                              )}
                              {formik.errors[key] && formik.touched[key] && (
                                <div className="text-danger small mt-1">
                                  {formik.errors[key]}
                                </div>
                              )}
                            </div> */}
                            <div className="col-8">
                              {key === "date" ? (
                                <DatePicker
                                  selected={
                                    formik.values[key]
                                      ? new Date(formik.values[key])
                                      : null
                                  }
                                  onChange={(date) =>
                                    formik.setFieldValue(key, date)
                                  }
                                  onBlur={() =>
                                    formik.setFieldTouched(key, true)
                                  }
                                  className={`form-control rounded-3 ${
                                    formik.errors[key] && formik.touched[key]
                                      ? "is-invalid"
                                      : ""
                                  }`}
                                  placeholderText="Select a date"
                                  dateFormat="dd-MM-yyyy"
                                />
                              ) : label === "Address" ? (
                                <textarea
                                  name={key}
                                  className={`form-control border border-dark-subtle rounded-3 ${
                                    formik.errors[key] && formik.touched[key]
                                      ? "is-invalid"
                                      : ""
                                  }`}
                                  placeholder={`Enter your ${label}`}
                                  value={formik.values[key]}
                                  onChange={formik.handleChange}
                                  onBlur={formik.handleBlur}
                                  rows={3}
                                />
                              ) : key === "mobile_number" ? (
                                // MOBILE FIELD + OTP UI
                                <div>
                                  <div className="d-flex">
                                    {/* <span className="input-group-text">+91</span> */}
                                    <input
                                      type="tel"
                                      placeholder={`Enter your ${label}`}
                                      name={key}
                                      className={`form-control bg-white rounded-3 ${
                                        formik.errors[key] &&
                                        formik.touched[key]
                                          ? "is-invalid"
                                          : ""
                                      }`}
                                      value={formik.values[key]}
                                      onChange={(e) => {
                                        let cleaned = e.target.value
                                          .replace(/\D/g, "")
                                          .slice(0, 10);
                                        if (
                                          cleaned.length > 0 &&
                                          !/^[6-9]/.test(cleaned)
                                        )
                                          return;
                                        formik.setFieldValue(key, cleaned);
                                      }}
                                      onBlur={formik.handleBlur}
                                    />
                                    {!otpVerified ? (
                                      <button
                                        type="button"
                                        className="ms-2"
                                        style={{
                                          padding: "10px 0px",
                                          width: "100px",
                                          backgroundColor: "#06103B",
                                          color: "white",
                                          border: "none",
                                          borderRadius: "8px",
                                          fontSize: "14px",
                                          fontWeight: "500",
                                          cursor: "pointer",
                                        }}
                                        onClick={handleGetOtp}
                                        disabled={previewOTP}
                                      >
                                        {previewOTPLoading ? (
                                          <FaSpinner className="animate-spin mx-2" />
                                        ) : (
                                          "Get OTP"
                                        )}
                                      </button>
                                    ) : (
                                      <span
                                        className="ms-2 fs-4"
                                        style={{ color: "#008000" }}
                                      >
                                        <BsFillPatchCheckFill />
                                      </span>
                                    )}
                                  </div>

                                  {otpSent && !otpVerified && (
                                    <div className="d-flex mt-2">
                                      {otp.map((digit, index) => (
                                        <input
                                          key={index}
                                          id={`otp-input-${index}`}
                                          type="text"
                                          className="form-control text-center mx-1 py-1"
                                          style={{
                                            width: "40px",
                                            height: "40px",
                                          }}
                                          maxLength="1"
                                          value={digit}
                                          onChange={(e) =>
                                            handleOtpChange(
                                              index,
                                              e.target.value
                                            )
                                          }
                                          onKeyDown={(e) =>
                                            handleOtpKeyDown(e, index)
                                          }
                                        />
                                      ))}
                                      <button
                                        type="button"
                                        className="btn ms-2"
                                        style={{
                                          padding: "10px 0px",
                                          width: "130px",
                                          backgroundColor: "#008000",
                                          color: "white",
                                          border: "none",
                                          borderRadius: "8px",
                                          fontSize: "14px",
                                          fontWeight: "500",
                                          cursor: "pointer",
                                        }}
                                        onClick={handleVerifyOtp}
                                      >
                                        {verifyOtpLoading ? (
                                          <FaSpinner className="animate-spin mx-2" />
                                        ) : (
                                          "Verify"
                                        )}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                // NORMAL INPUT
                                <input
                                  type={
                                    label === "Email Address" ? "email" : "text"
                                  }
                                  placeholder={`Enter your ${label}`}
                                  name={key}
                                  className={`form-control border border-dark-subtle rounded-3 ${
                                    formik.errors[key] && formik.touched[key]
                                      ? "is-invalid"
                                      : ""
                                  }`}
                                  value={formik.values[key]}
                                  onChange={(e) => {
                                    const { value } = e.target;
                                    const alphabetOnlyFields = ["vendor_name"];
                                    if (alphabetOnlyFields.includes(key)) {
                                      const alphabetOnly = value.replace(
                                        /[^a-zA-Z\s]/g,
                                        ""
                                      );
                                      formik.setFieldValue(key, alphabetOnly);
                                    } else {
                                      formik.handleChange(e);
                                    }
                                  }}
                                  onBlur={formik.handleBlur}
                                />
                              )}

                              {formik.errors[key] && formik.touched[key] && (
                                <div className="text-danger small mt-1">
                                  {formik.errors[key]}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )
                      )}

                      <div className="row mb-4">
                        <div className="col-12">
                          <div className="form-check small d-flex">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id="termsCheck"
                              checked={agreeTerms}
                              onChange={(e) => setAgreeTerms(e.target.checked)}
                            />
                            <label
                              className="form-check-label ms-2"
                              style={{ fontSize: "13px" }}
                              htmlFor="termsCheck"
                            >
                              I confirm that the above information is accurate
                              and I agree to the terms and conditions.
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-12 d-grid">
                          <Button
                            type="submit"
                            disabled={!agreeTerms || selected || !otpVerified}
                            className="text-white fw-semibold"
                            style={{
                              padding: "10px 0",
                              backgroundColor: "#06103B",
                              border: "none",
                              borderRadius: "4px",
                              fontSize: "14px",
                              fontWeight: "500",
                              cursor: agreeTerms ? "pointer" : "not-allowed",
                              width: "100%",
                              opacity: agreeTerms && otpVerified ? 1 : 0.6,
                            }}
                          >
                            {selected ? "Sending ....." : "Preview"}
                          </Button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>
      <style>{`
      .react-datepicker-wrapper,
.react-datepicker__input-container,
.react-datepicker__input-container input {
  width: 100% !important;
}


      `}</style>
    </div>
  );
}

export default Vendor_Mou_Register;
