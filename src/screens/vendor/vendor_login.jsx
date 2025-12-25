import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import "bootstrap/dist/css/bootstrap.min.css";
import Vendor from "../../assets/images/auth_images/vendor.png";
import Rocket from "../../assets/images/auth_images/rocket.png";
import New_Logo from "../../assets/images/logos/new_logo.png";
import "../../styles/auth.css";
import { useFormik } from "formik";
import {
  forgot_password_email_validation_Schema,
  vendor_login_validation_schema,
} from "../../utils/vendor_validation_schema/validationSchema";
import {
  confirm_vendor,
  confirmForgotPassword,
  forgotPassword,
  login_vendor_details,
} from "../../redux/slice/vendorSlice";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useAuth } from "../../hooks/authController";
import {
  toastError,
  toastSuccess,
} from "../../utils/vendor_validation_schema/toasters";
import { Link, useNavigate } from "react-router-dom";
import { resend_email_otp_data } from "../../redux/slice/vendorSlice";
import { Button, Form, Row, Col } from "react-bootstrap";
import { Eye, EyeOff } from "lucide-react";
import { Modal } from "bootstrap";
import {
  sweetError,
  sweetLoading,
  sweetSuccess,
} from "../../utils/vendor_validation_schema/sweetAlert";
import Swal from "sweetalert2";
import MouPdfViewer from "./MouPdfViewer";

function Vendor_Login() {
  const [showMouPdf, setShowMouPdf] = useState(false);

  const dispatch = useDispatch();
  const { login, setUser } = useAuth();
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // forgot password state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { forgotPassword_loading } = useSelector((state) => state.vendor);

  const confirmModalRef = useRef(null);
  const successModalRef = useRef(null);

  // Effect for handling Escape key and outside click
  useEffect(() => {
    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        if (showConfirmModal) {
          setShowConfirmModal(false);
        }
        if (showSuccessModal) {
          setShowSuccessModal(false);
        }
      }
    };

    const handleOutsideClick = (event) => {
      // Check if click is outside the confirm modal
      if (
        showConfirmModal &&
        confirmModalRef.current &&
        !confirmModalRef.current.contains(event.target)
      ) {
        setShowConfirmModal(false);
      }

      // Check if click is outside the success modal
      if (
        showSuccessModal &&
        successModalRef.current &&
        !successModalRef.current.contains(event.target)
      ) {
        setShowSuccessModal(false);
      }
    };

    // Add event listeners when modals are open
    if (showConfirmModal || showSuccessModal) {
      document.addEventListener("keydown", handleEscapeKey);
      document.addEventListener("mousedown", handleOutsideClick);

      // Prevent body scroll when modal is open
      document.body.style.overflow = "hidden";
    }

    // Cleanup function
    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.body.style.overflow = "unset";
    };
  }, [showConfirmModal, showSuccessModal]);

  // Add these states near your other states
  const [passwordErrors, setPasswordErrors] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  // Add validation function
  const validatePassword = (password) => {
    if (!password) return "Password is required";
    if (password.length < 8)
      return "Password must be at least 8 characters long";
    if (!/[A-Z]/.test(password))
      return "Password must contain at least one uppercase letter";
    if (!/[a-z]/.test(password))
      return "Password must contain at least one lowercase letter";
    if (!/\d/.test(password))
      return "Password must contain at least one number";
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password))
      return "Password must contain at least one special character";
    return "";
  };

  const [confirmPassPayload, setConfirmPassPayload] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Formik for Vendor Login
  const vendor_login_formik1 = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: vendor_login_validation_schema,
    onSubmit: async (values) => {
      const { email, password } = values;
      const data = { email, password };
      try {
        const response = await login(values);

        // Process login response
        if (response.statusCode === 201) {
          // Successful login - redirect to dashboard or appropriate page
          setTimeout(() => {
            navigate("/dashboard"); // Replace with your actual route
          }, 1000);

          // Optional: Reset form after successful login
          resetForm();
        }
        // No need to handle error toasts here as they are now handled in the auth context
      } catch (error) {
        // console.error("Error during login submission:", error);
      } finally {
        setIsLoading(false);
        setSubmitting(false);
      }
    },
  });

  // Formik for Vendor Login
  const vendor_login_formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: vendor_login_validation_schema,
    onSubmit: async (values) => {
      sweetLoading("Logging in...");
      const { email, password } = values;
      const data = { email, password }; // Include locality in the data sent
      try {
        const response = await login(data);
        if (response.statusCode === 201) {
          Swal.close(); // Stop loader
          sweetSuccess("Login Success", "Vendor logged in successfully!");
          setTimeout(() => {
            setUser(response.userDetails);
          }, 2000); // 3 seconds delay
        } else if (response.statusCode === 423) {
          // Show error toast
          Swal.close();

          sweetError(response.message || data.error);

          // Wait for toast to finish (2000 ms), then move to next step
          nextStep();
          setSeconds(20);
          setCanResend(false);
        } else {
          const errorMsg =
            response.message || "Login failed. Please try again.";
          sweetError(errorMsg);
        }
      } catch (error) {
        Swal.close();
        // toast.error("Login failed. Please try again.");
      }
    },
  });

  // Go to next step
  const nextStep = () => {
    setStep((prev) => prev + 1);
  };

  // Go to previous step
  const prevStep = () => {
    // Make sure it doesn't go below step 1
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  useEffect(() => {
    if (step === 2) {
      // resendOTP();
    }
  }, [step]);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.2 } }),
  };

  // resend otp and verifucation
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);
  const [canResend, setCanResend] = useState(true);
  const [seconds, setSeconds] = useState(0);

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
    const otp = otpValues.join("");
    if (otp.length === 6) {
      setLoading(true); // Start loading
      try {
        const payload = {
          email: vendor_login_formik.values.email,
          confirmationCode: otp,
        };
        const response = await dispatch(confirm_vendor(payload));
        const data = response.payload;
        if (data.statusCode === 201) {
          toastSuccess(data.message);

          navigate("/vendor/login");
          setStep(1);
        } else {
          toastError(data.message || data.error);
        }
      } catch (error) {
        toastError("Unexpected Error", "Please try again later.");
      } finally {
        setLoading(false); // Stop loading regardless of success or error
      }
    } else {
      toastError("Please enter a complete 6-digit OTP.");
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
    ``;
  }, [seconds, canResend]);

  const resendOTP = async (e) => {
    // e.preventDefault();

    if (!canResend) return;

    try {
      const payload = {
        email: vendor_login_formik.values.email,
      };
      const response = await dispatch(resend_email_otp_data(payload));
      const data = response.payload;
      if (data.statusCode === 201) {
        toastSuccess(data.message);
        setSeconds(20);
        setCanResend(false);
      } else {
        if (data.message) {
          toastError(data.message);
        } else {
          toastError(data.error);
        }
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
    }
  };

  // forgot password

  const forgotpassword_formik = useFormik({
    initialValues: {
      email: "",
    },

    validationSchema: forgot_password_email_validation_Schema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const result = await dispatch(forgotPassword(values));
        console.log("forgot password", result);
        if (forgotPassword.fulfilled.match(result)) {
          const { statusCode, message } = result.payload;

          if (statusCode === 201) {
            toastSuccess(message || "Password Reset Link send successfully!");
            setShowConfirmModal(true);
            // Fetch the modal element using its ID
            const modalElement = document.getElementById("forgotPasswordModal");
            // Use Bootstrap's Modal API to close the modal
            const modalInstance = Modal.getInstance(modalElement); // Using the imported Modal class
            if (modalInstance) {
              modalInstance.hide(); // Close the modal
              modalInstance.hide();
            }
            if (modalInstance) {
              modalInstance.hide();
            }
            setSeconds(20);
            setCanResend(false);
          } else if (statusCode === 401) {
            toastError(message || "Something went wrong. Please try again.");
          } else if (statusCode === 500) {
            toastError(message || "Something went wrong. Please try again.");
          } else {
            toastError(message || "Failed to register student.");
          }
        } else if (forgotPassword.rejected.match(result)) {
          toastError(
            result.payload?.message ||
              result.payload?.error ||
              result.payload?.messagev ||
              "Failed to register student."
          );
        }
      } catch (error) {
        console.error("Unexpected Error:", error);
        //toastError('Something went wrong. Please try again.');
      }
    },
  });

  useEffect(() => {
    if (forgotpassword_formik?.values?.email) {
      setConfirmPassPayload((prev) => ({
        ...prev,
        email: forgotpassword_formik.values.email,
      }));
    }
  }, [forgotpassword_formik?.values?.email]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (
      !confirmPassPayload.email ||
      !confirmPassPayload.otp ||
      !confirmPassPayload.newPassword ||
      !confirmPassPayload.confirmPassword
    ) {
      toastError("Please fill all the fields");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("email", confirmPassPayload.email);
      formData.append("otp", confirmPassPayload.otp);
      formData.append("newPassword", confirmPassPayload.newPassword);
      formData.append("confirmPassword", confirmPassPayload.confirmPassword);
      const response = await dispatch(confirmForgotPassword(formData));
      if (confirmForgotPassword.fulfilled.match(response)) {
        toastSuccess("Password changed successfully");
        setTimeout(() => {
          setShowConfirmModal(false);
        }, 2000);

        setShowConfirmModal(false); // Close reset modal
        setShowSuccessModal(true); // Open success modal
        return;
      }
      if (confirmForgotPassword.rejected.match(response)) {
        toastError(
          response?.payload?.message ||
            response.payload?.error ||
            "Something went wrong. Please try again later."
        );
        return;
      }

      toastError("Something went wrong. Please try again.");
    } catch (error) {
      console.error("Error fetching doctor details:", error);
      toastError(
        error.message || "Something went wrong. Please try again later."
      );
    }
  };
  const MotionLink = motion(Link);

  return (
    <>
      <div
        className="d-flex align-items-center min-vh-100 w-100"
        style={{
          backgroundImage: `url(${Vendor})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          overflowX: "hidden",
        }}
      >
        <div className="container-fluid">
          <div className="row justify-content-center align-items-center">
            {/* Left Side Image */}
            <motion.div
              className="col-md-6 d-none d-md-block text-center"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <img
                src={Rocket}
                alt="Vendor Login"
                className="img-fluid"
                style={{
                  maxWidth: "80%",
                  maxHeight: "600px",
                  objectFit: "contain",
                }}
              />
            </motion.div>

            {/* Right Side Form */}
            {step === 1 && (
              <>
                <motion.div
                  className="col-md-6"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.div
                    className="card px-5 py-4 shadow-lg auth-card"
                    style={{ maxWidth: "500px", borderRadius: "10px" }}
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
                      className="text-center mb-3"
                      variants={fadeIn}
                      custom={1}
                    >
                      <img
                        src={New_Logo}
                        alt="Skillorea"
                        className="img-fluid"
                        style={{ maxWidth: "150px" }}
                      />
                    </motion.div>

                    {/* <motion.h5 className="text-start small" style={{ color: "#143658" }} variants={fadeIn} custom={2}>
                      Login
                    </motion.h5> */}
                    <form onSubmit={vendor_login_formik.handleSubmit}>
                      {/* {[
                        { label: "E-mail address", name: "email", type: "email", placeholder: "Enter E-Mail Address" },
                        { label: "Password", name: "password", type: "password", placeholder: "Enter your password" }
                      ].map((field, index) => (
                        <motion.div className="mb-3 auth-form" key={index} variants={fadeIn} custom={index + 3}>
                          <label className="form-label small" style={{ color: "#143658" }}>{field.label} <span className="text-danger">*</span></label>
                          <div className="position-relative">
                            
                            <input
                              type={field.name === "password" ? (showPassword ? "text" : "password") : field.type}
                              name={field.name}
                              className={`form-control ${
                                vendor_login_formik.errors[field.name] && vendor_login_formik.submitCount > 0 ? 'is-invalid' : ''
                              }`}
                              placeholder={field.placeholder}
                              value={vendor_login_formik.values[field.name]}
                              onChange={(e) => {
                                const { name, value } = e.target;
                                const updatedValue = name === "email" ? value.toLowerCase() : value;
                                vendor_login_formik.setFieldValue(name, updatedValue);
                              }}
                              onBlur={vendor_login_formik.handleBlur}
                            />
                             {vendor_login_formik.touched[field.name] && vendor_login_formik.errors[field.name] && (
                            <div className="invalid-feedback">
                              {vendor_login_formik.errors[field.name]}
                            </div>
                          )}

                            {field.name === "password" && (
                              <span
                                onClick={() => setShowPassword(!showPassword)}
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

                                 {showPassword ? "👁️" : "🙈"}
                         
                              </span>
                            )}
                          </div>

                          {vendor_login_formik.errors[field.name] && vendor_login_formik.submitCount > 0 && (
                            <div className="invalid-feedback">
                              {vendor_login_formik.errors[field.name]}
                            </div>
                          )}
                        </motion.div>
                      ))} */}

                      {[
                        {
                          label: "E-mail address",
                          name: "email",
                          type: "email",
                          placeholder: "Enter E-Mail Address",
                        },
                        {
                          label: "Password",
                          name: "password",
                          type: "password",
                          placeholder: "Enter your password",
                        },
                      ].map((field, index) => (
                        <motion.div
                          className="mb-3 auth-form"
                          key={index}
                          variants={fadeIn}
                          custom={index + 3}
                        >
                          <label
                            className="form-label small"
                            style={{ color: "#143658" }}
                          >
                            {field.label} <span className="text-danger">*</span>
                          </label>
                          <div className="position-relative">
                            <input
                              type={
                                field.name === "password"
                                  ? showPassword
                                    ? "text"
                                    : "password"
                                  : field.type
                              }
                              name={field.name}
                              className={`form-control ${
                                vendor_login_formik.errors[field.name] &&
                                vendor_login_formik.submitCount > 0
                                  ? "is-invalid"
                                  : ""
                              }`}
                              placeholder={field.placeholder}
                              value={vendor_login_formik.values[field.name]}
                              onChange={(e) => {
                                const { name, value } = e.target;
                                const updatedValue =
                                  name === "email"
                                    ? value.toLowerCase()
                                    : value;
                                vendor_login_formik.setFieldValue(
                                  name,
                                  updatedValue
                                );
                              }}
                              onBlur={vendor_login_formik.handleBlur}
                            />

                            {vendor_login_formik.touched[field.name] &&
                              vendor_login_formik.errors[field.name] && (
                                <div className="invalid-feedback">
                                  {vendor_login_formik.errors[field.name]}
                                </div>
                              )}

                            {/* Conditionally show eye icon only when there's no validation error */}
                            {field.name === "password" &&
                              !(
                                vendor_login_formik.errors.password &&
                                vendor_login_formik.submitCount > 0
                              ) && (
                                <span
                                  onClick={() => setShowPassword(!showPassword)}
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
                                  {showPassword ? "👁️" : "🙈"}
                                </span>
                              )}
                          </div>

                          {vendor_login_formik.errors[field.name] &&
                            vendor_login_formik.submitCount > 0 && (
                              <div className="invalid-feedback">
                                {vendor_login_formik.errors[field.name]}
                              </div>
                            )}
                        </motion.div>
                      ))}

                      <motion.button
                        type="submit"
                        className="btn btn-custom w-100 mt-4"
                        variants={fadeIn}
                        custom={5}
                        disabled={vendor_login_formik.isSubmitting}
                      >
                        {vendor_login_formik.isSubmitting
                          ? "Logging in..."
                          : "Login"}
                      </motion.button>
                    </form>

                    <motion.div
                      className="text-center mt-4 d-flex justify-content-between align-items-center"
                      variants={fadeIn}
                      custom={6}
                    >
                      <span
                        className="small"
                        style={{ color: "#143658", cursor: "pointer" }}
                        data-bs-toggle="modal"
                        data-bs-target="#forgotPasswordModal"
                      >
                        Forgot Password
                      </span>
                      <span className="text-muted small">
                        New to Skillorea?
                        {/* <Link to="/vendor/register" style={{ color: "#143658" }}>Register</Link> */}
                        {/* <Link to="/login_mou_register" style={{ color: "#143658" }}>Register</Link> */}
                        <span
                          onClick={() => setShowMouPdf(true)}
                          style={{ color: "#143658", cursor: "pointer" }}
                        >
                          Register
                        </span>
                      </span>
                    </motion.div>

                    <motion.div
                      className="d-flex align-items-center my-4"
                      variants={fadeIn}
                      custom={7}
                    >
                      <div className="flex-grow-1 border-top"></div>
                      <span className="mx-2 text-muted small">OR</span>
                      <div className="flex-grow-1 border-top"></div>
                    </motion.div>

                    <motion.button
                      className="btn btn-custom-outline"
                      variants={fadeIn}
                      custom={8}
                      onClick={() => navigate("/vendor/login-with-otp")}
                    >
                      Login with OTP
                    </motion.button>
                    {/* <motion.button className="btn btn-custom w-100 auth-btn" variants={fadeIn} custom={8}>
                                    <motion.div className="d-flex align-items-center my-4" variants={fadeIn} custom={7}>
                                        <div className="flex-grow-1 border-top"></div>
                                        <span className="mx-2 text-muted small">OR</span>
                                        <div className="flex-grow-1 border-top"></div>
                                    </motion.div>

                                    <motion.button className="btn btn-custom w-100 auth-btn" variants={fadeIn} custom={8}>
                                        Login with OTP
                                    </motion.button> */}
                    <motion.footer
                      className="footer d-flex justify-content-center py-3 mt-md-0 mt-lg-2 mt-xl-2"
                      variants={fadeIn}
                      custom={9}
                    >
                      <MotionLink
                        to="/customer-support"
                        className="text-decoration-none me-3 small"
                        style={{ color: "#170645" }}
                        variants={fadeIn}
                        custom={10}
                        initial={false}
                      >
                        Customer Support
                      </MotionLink>

                      <span className="divider-vertical mx-2"></span>
                      <MotionLink
                        to="/terms-condition"
                        className="text-decoration-none small"
                        style={{ color: "#170645" }}
                        variants={fadeIn}
                        custom={11}
                        initial={false}
                      >
                        Terms of Service
                      </MotionLink>
                    </motion.footer>
                  </motion.div>
                </motion.div>
              </>
            )}
            {step === 2 && (
              <>
                <motion.div
                  className="col-md-6"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.div
                    className="card px-5 py-4 shadow-lg auth-card"
                    style={{ maxWidth: "500px", borderRadius: "10px" }}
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
                      </label>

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
                        <div className="text-center mt-3">
                          <p>
                            Didn't receive the code?{" "}
                            {canResend ? (
                              <span
                                style={{ cursor: "pointer" }}
                                onClick={resendOTP}
                              >
                                Resend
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
                      <motion.button
                        className="btn w-50 btn-custom me-2"
                        variants={fadeIn}
                        custom={5}
                        onClick={prevStep}
                        style={{ fontSize: "13px" }}
                      >
                        Back
                      </motion.button>

                      <motion.button
                        type="button"
                        variants={fadeIn}
                        custom={9}
                        style={{ fontSize: "13px" }}
                        className="btn w-50 btn-custom me-2"
                        onClick={verifyOtp}
                        disabled={loading} // Optional: disable while loading
                      >
                        {loading ? "Processing..." : "Verify"}
                      </motion.button>
                    </motion.div>
                  </motion.div>
                </motion.div>
              </>
            )}
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-80 text-center">
              <h2 className="text-xl font-semibold mb-4">Login Error</h2>
              <p>{errorMsg}</p>
              <button
                onClick={() => setShowModal(false)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ForgotPassword Modal */}
      <div
        className="modal fade"
        id="forgotPasswordModal"
        data-bs-backdrop="static"
        data-bs-keyboard="false"
        tabindex="-1"
        aria-labelledby="forgotPasswordModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog my-1 modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body">
              <div className="container p-4">
                <form onSubmit={forgotpassword_formik.handleSubmit}>
                  <div className="d-flex flex-column align-items-center">
                    <div className="col-10 mb-3 ">
                      <label
                        htmlFor="studentName"
                        className="form-label text-dark fw-semibold"
                        style={{ marginBottom: "4px" }}
                      >
                        Reset your Password
                      </label>
                    </div>
                    <div className="col-10 mb-3 ">
                      <label
                        htmlFor="studentName"
                        className="form-label text-muted small"
                        style={{ marginBottom: "4px" }}
                      >
                        Forgot your password?
                      </label>
                    </div>
                    <div className="col-10 mb-3 ">
                      <label
                        htmlFor="studentName"
                        className="form-label text-dark small"
                        style={{ marginBottom: "4px" }}
                      >
                        Please enter your registered E-mail address and We’ll
                        send you reset password link to you.
                      </label>
                    </div>
                    <div className="col-10 mb-3">
                      <input
                        type="email"
                        // className="form-control form-control-lg mx-auto"
                        className={`form-control form-control-lg mx-auto ${
                          forgotpassword_formik.touched.email &&
                          forgotpassword_formik.errors.email
                            ? "is-invalid"
                            : ""
                        }`}
                        id="email"
                        placeholder="Enter E-Mail Address"
                        {...forgotpassword_formik.getFieldProps("email")}
                      />
                      {forgotpassword_formik.touched.email &&
                        forgotpassword_formik.errors.email && (
                          <div className="invalid-feedback">
                            {forgotpassword_formik.errors.email}
                          </div>
                        )}
                    </div>
                    <div className="col-10 mb-3">
                      {/* <a href="/login/new_password" className="btn btn-custom w-100 mt-3">
                                                    Send mail
                                                </a> */}
                      <button
                        type="submit"
                        className="btn btn-custom w-100 mt-2"
                        disabled={forgotPassword_loading}
                      >
                        {forgotPassword_loading ? "Submitting..." : "Send Mail"}
                      </button>
                    </div>
                  </div>
                  <div className="mt-md-2 mt-lg-2 mt-xl-2 px-4">
                    <div>
                      <span className="small" data-bs-dismiss="modal">
                        <i class="fa-solid fa-arrow-left me-2"></i>Back to{" "}
                        <span
                          style={{ cursor: "pointer", color: " #170645" }}
                          className="fw-semibold text-decoration-none"
                        >
                          Sign In
                        </span>{" "}
                      </span>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Password Modal */}

      {/* ⚠️ Modal */}

      {showConfirmModal && (
        <form onSubmit={handleResetPassword}>
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              backgroundColor: "rgba(0, 0, 0, 0.3)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
            }}
          >
            <div
              ref={confirmModalRef}
              className="px-5 py-4 position-relative"
              style={{
                backgroundColor: "#efefef",
                borderRadius: "16px",
                width: "90%",
                maxWidth: "500px",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.2)",
              }}
            >
              {/* Close Button - Top Right */}
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "20px",
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  color: "#170645",
                  cursor: "pointer",
                  width: "30px",
                  height: "30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = "rgba(23, 6, 69, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "transparent";
                }}
              >
                &times; {/* This is the X symbol */}
              </button>

              <div className="d-flex justify-content-center mt-2">
                <img src="\images\logo\logo.png" alt="logo" className="logo" />
              </div>
              <p
                className="mt-3 mb-1"
                style={{
                  fontSize: "15px",
                  fontWeight: "600",
                  color: "#170645",
                  marginBottom: "20px",
                }}
              >
                Create a New Password
              </p>
              <p className="small text-muted mb-3">
                Set a secure password to protect your account
              </p>
              <div className="row g-3 text-start mb-3">
                <div className="col-md-4">
                  <label htmlFor="otp" className="small">
                    Enter OTP
                  </label>
                </div>
                <div className="col-md-8">
                  <input
                    type="text"
                    className="form-control"
                    placeholder=""
                    id="otp"
                    maxLength={6}
                    inputMode="numeric"
                    value={confirmPassPayload.otp || ""}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setConfirmPassPayload((prev) => ({
                        ...prev,
                        otp: value.slice(0, 6),
                      }));
                    }}
                  />
                </div>
              </div>

              {/* Password Field */}
              {/* <div className="row g-3 text-start mb-3">
                <div className="col-md-4">
                  <label htmlFor="password" className="small">
                    Password
                  </label>
                </div>
                <div className="col-md-8 position-relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-control"
                    id="password"
                    onChange={(e) =>
                      setConfirmPassPayload((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                  />
                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="position-absolute top-50 end-0 translate-middle-y me-3"
                    style={{ cursor: "pointer" }}
                  >
                    {showPassword ? "👁️" : "🙈"}
                  </span>
                </div>
              </div> */}
              {/* Password Field */}
              <div className="row g-3 text-start mb-3">
                <div className="col-md-4">
                  <label htmlFor="password" className="small">
                    Password
                  </label>
                </div>
                <div className="col-md-8 position-relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className={`form-control ${
                      passwordErrors.newPassword ? "is-invalid" : ""
                    }`}
                    id="password"
                    value={confirmPassPayload.newPassword}
                    onChange={(e) => {
                      const value = e.target.value;
                      const error = validatePassword(value);
                      setPasswordErrors((prev) => ({
                        ...prev,
                        newPassword: error,
                      }));
                      setConfirmPassPayload((prev) => ({
                        ...prev,
                        newPassword: value,
                      }));
                    }}
                  />
                  {passwordErrors.newPassword && (
                    <div className="invalid-feedback">
                      {passwordErrors.newPassword}
                    </div>
                  )}
                  {/* Conditionally show eye icon - only when no error */}
                  {!passwordErrors.newPassword &&
                    confirmPassPayload.newPassword && (
                      <span
                        onClick={() => setShowPassword(!showPassword)}
                        className="position-absolute top-50 end-0 translate-middle-y me-3"
                        style={{ cursor: "pointer" }}
                      >
                        {showPassword ? "👁️" : "🙈"}
                      </span>
                    )}
                </div>
              </div>

              {/* Confirm Password Field */}
              <div className="row g-3 text-start mb-3">
                <div className="col-md-4">
                  <label htmlFor="confirmPassword" className="small">
                    Confirm Password
                  </label>
                </div>
                <div className="col-md-8 position-relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    className="form-control"
                    id="confirmPassword"
                    onChange={(e) =>
                      setConfirmPassPayload((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                  />
                  <span
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="position-absolute top-50 end-0 translate-middle-y me-3"
                    style={{ cursor: "pointer" }}
                  >
                    {showConfirm ? "👁️" : "🙈"}
                  </span>
                </div>
              </div>

              <div className="mt-3">
                <button
                  type="submit"
                  disabled={forgotPassword_loading}
                  style={{
                    backgroundColor: "#170645",
                    color: "#FFFFFF",
                    padding: "8px 32px",
                    border: "none",
                    borderRadius: "8px",
                    // fontWeight: '500',
                    fontSize: "14px",
                    width: "100%",
                    cursor: "pointer",
                  }}
                >
                  {forgotPassword_loading ? "Submitting..." : "Reset Password"}
                </button>
              </div>
              <div className="d-flex justify-content-evenly mt-3">
                <p
                  className="mt-3"
                  style={{ color: "#170645", fontSize: "14px" }}
                >
                  Customer Support
                </p>
                <p
                  className="mt-3"
                  style={{ color: "#170645", fontSize: "14px" }}
                >
                  Terms of Service
                </p>
              </div>
            </div>
          </div>
        </form>
      )}
      {/* success modal */}
      {/* ✅ Success Modal */}
      {showSuccessModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <div
            ref={successModalRef}
            className="px-5 py-4 text-center position-relative"
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              width: "90%",
              maxWidth: "400px",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.2)",
            }}
          >
            {/* Close Button - Top Right */}
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              style={{
                position: "absolute",
                top: "15px",
                right: "20px",
                background: "none",
                border: "none",
                fontSize: "24px",
                color: "#170645",
                cursor: "pointer",
                width: "30px",
                height: "30px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "rgba(23, 6, 69, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
              }}
            >
              &times;
            </button>
            <div className="d-flex justify-content-center mt-2">
              <img src="/images/logo/logo.png" alt="logo" className="logo" />
            </div>
            <p
              className="mt-3 mb-2"
              style={{ color: "#170645", fontWeight: "600", fontSize: "17px" }}
            >
              Reset Password
            </p>
            <div className="d-flex justify-content-center mt-2 mb-2">
              <img
                src="\images\reset_success.png"
                alt="logo"
                style={{ width: "50px" }}
              />
            </div>
            <p className="text-muted" style={{ fontSize: "14px" }}>
              Your password has been Successfully reset! Click Below to login
              Skill Orea.
            </p>
            <button
              onClick={() => setShowSuccessModal(false)}
              style={{
                backgroundColor: "#170645",
                color: "#FFFFFF",
                padding: "8px 32px",
                border: "none",
                borderRadius: "8px",
                // fontWeight: '500',
                fontSize: "14px",
                width: "100%",
                cursor: "pointer",
              }}
            >
              Continue
            </button>
            <div className="d-flex justify-content-evenly mt-3">
              <p
                className="mt-3"
                style={{ color: "#170645", fontSize: "14px" }}
              >
                Customer Support
              </p>
              <p
                className="mt-3"
                style={{ color: "#170645", fontSize: "14px" }}
              >
                Terms of Service
              </p>
            </div>
          </div>
        </div>
      )}

      <MouPdfViewer
        show={showMouPdf}
        onHide={() => setShowMouPdf(false)}
        selectedRowData={null}
        showContinueButton={true}
        redirectPath="/login_mou_register"
      />
    </>
  );
}

export default Vendor_Login;
