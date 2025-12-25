import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import "bootstrap/dist/css/bootstrap.min.css";
import Vendor from "../../assets/images/auth_images/vendor.png";
import Rocket from "../../assets/images/auth_images/rocket.png";
import New_Logo from "../../assets/images/logos/new_logo.png";
import "../../styles/auth.css";
import { useFormik } from "formik";
import { vendor_login_with_otp_validation_schema, otp_verification_Schema } from "../../utils/vendor_validation_schema/validationSchema";
import { vendor_login_with_otp_data, vendor_verify_login_otp_data } from "../../redux/slice/vendorSlice";
import { FaSpinner } from "react-icons/fa"; // Spinner icon
import { useDispatch } from "react-redux";
import { toastSuccess, toastError } from "../../utils/vendor_validation_schema/toastUtils";
import { useAuth } from "../../hooks/authController";
import { Link, useNavigate } from "react-router-dom";
import MouPdfViewer from "./MouPdfViewer";
function Vendor_Login_With_Otp() {
        const [showMouPdf, setShowMouPdf] = useState(false);
    

    const [showPassword, setShowPassword] = useState(false);
    const [ otp_processing, setOtpProcessing] = useState(false);
      const { setUser } = useAuth();
    const MotionLink = motion(Link);
    const [ verify_otp_loading, set_verify_otp_loading] = useState(false);
    const [session, setSession] = useState(""); // State to store session data
    const [username, setUsername] = useState(""); // State to store username
    const dispatch = useDispatch();
    const fadeIn = {
        hidden: { opacity: 0, y: 20 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: { delay: i * 0.2 },
        }),
    };

     
    // send otp verification
    const send_otp_formik = useFormik({
        initialValues: { phoneNumber: "" },
        validationSchema: vendor_login_with_otp_validation_schema,
        onSubmit: async (values, { resetForm }) => {
            try {
                setOtpProcessing(true);
                const result = await dispatch(vendor_login_with_otp_data(values));
                console.log("🚀 OTP Result:", result);
                const { statusCode, message, session, username } = result.payload;
                if (statusCode === 201) {
                    toastSuccess(message);
                    setOtpProcessing(false);    
                    setSession(session); 
                    setUsername(username);        
                    setShowVerifyOtp(true);
                    startResendTimer();
                } else {
                    setOtpProcessing(false);
                    toastError(message || "Failed to Login student.");
                }
                
            } catch (error) {
                console.error("🚨 Unexpected Error:", error);
                setOtpProcessing(false);
                toastError("Something went wrong. Please try again.");
            }
        },
    });


    // Timer for Resend OTP	
    // Manage OTP form visibility
    const [showVerifyOtp, setShowVerifyOtp] = useState(false);

    // Resend OTP state & timer
    const [resendDisabled, setResendDisabled] = useState(false);
const [resendTimer, setResendTimer] = useState(0);
const [timerInterval, setTimerInterval] = useState(null);
    const [timer, setTimer] = useState(60);
    const timerRef = useRef(null);
    const navigate = useNavigate();
    // Function to start the timer
    
    const startResendTimer = () => {
    setResendTimer(30);
    setResendDisabled(true);
    
    const interval = setInterval(() => {
        setResendTimer((prevTimer) => {
            if (prevTimer <= 1) {
                clearInterval(interval);
                setResendDisabled(false);
                return 0;
            }
            return prevTimer - 1;
        });
    }, 1000);
    
    setTimerInterval(interval);
};

// Clear timer function (call this when component unmounts or when needed)
const clearResendTimer = () => {
    if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
    }
    setResendTimer(0);
    setResendDisabled(false);
};

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, []);


     // Verify OTP verification

    const inputRefs = Array.from({ length: 6 }, () => useRef(null));
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);

    // Handle input change
    const handleInput = (e, index) => {
        const value = e.target.value;
        if (!/^\d?$/.test(value)) return; // Allow only numbers

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        verify_otp_formik.setFieldValue("otp", newOtp.join(""));

        // Move to next input field
        if (value && index < 5) inputRefs[index + 1].current.focus();
    };

    // Handle backspace navigation
    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs[index - 1].current.focus();
        }
    };

    const verify_otp_formik = useFormik({
        initialValues: { username : username, otp: "", session: session },
        validationSchema: otp_verification_Schema,
          enableReinitialize: true, 
        onSubmit: async (values, { resetForm }) => {

            try {
                setOtpProcessing(true);
                const result = await dispatch(vendor_verify_login_otp_data(values));

                if (vendor_verify_login_otp_data.fulfilled.match(result)) {
                    const { statusCode, message, userDetails } = result.payload;
                    if (statusCode === 201) {
                        toastSuccess(message);
                        // Decode JWT to get the expiration time
                        // const expirationTime = tokenPayload.exp * 1000; // Convert to milliseconds
                        // Store the token and expiration time in localStorage
                       
                        // localStorage.setItem('tokenExpiry', expirationTime.toString());

                        // Redirect to dashboard after a delay
                        setUser(userDetails);
                        setTimeout(() => {
                            navigate("/dashboard");
                        }, 2000); // 2-second delay for the toast to display                     
                    }
                    else if (statusCode === 400 && statusCode > 400) {
                        const { message , session } = result.payload;
                        setSession(session); // Update session state
                        toastError(message);
                    }

                    else {
                        // toastError(message || "Failed to Verify student.");
                    }
                } else if (vendor_verify_login_otp_data.rejected.match(result)) {
                    const { session ,message, statusCode } = result.payload;
                    if(statusCode === 403 && message === "Incorrect OTP. Please try again.") {
                        toastError("Incorrect OTP. Please try again.");
                    setSession(session); // Update session state
                        return
                    }
                    toastError(message || "Failed to Verify student.");
                    return
                }
            } catch (error) {
                console.error("🚨 Unexpected Error:", error);
                toastError("Something went wrong. Please try again.");
            }finally{
                setOtpProcessing(false);
            }
        },
    });

    // Resend OTP function
   const handleResendOtp = async () => {
    if (resendDisabled) return; // Prevent multiple calls
    
    try {
        setResendDisabled(true);
        const student_mobile_number = send_otp_formik.values.phoneNumber;
        const result = await dispatch(vendor_login_with_otp_data({"phoneNumber": student_mobile_number}));
        
        if (vendor_login_with_otp_data.fulfilled.match(result)) {
            const { statusCode, message, token, student } = result.payload;
            
            if (statusCode === 201) {
                toastSuccess(message);
                startResendTimer(); // Start the 30-second timer
                clearOtp();
            } else {
                toastError(message || "Failed to Login student.");
                setResendDisabled(false);
            }
        } else {
            toastError("Failed to resend OTP.");
            setResendDisabled(false);
        }
    } catch (error) {
        toastError("Something went wrong.");
        setResendDisabled(false);
    }
};

// Format timer display
const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

    const clearOtp = () => {
        setOtp(Array(otp.length).fill("")); // Reset OTP state
        inputRefs.forEach(ref => ref.current && (ref.current.value = "")); // Clear input fields
    };

useEffect(() => {
    return () => {
        clearResendTimer();
    };
}, []);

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
                    {/* Left Side Image */}
                    <motion.div
                        className="col-md-6 d-none d-md-block"
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <img
                            src={Rocket}
                            alt="Vendor Login"
                            className="img-fluid"
                            style={{ maxWidth: "80%", maxHeight: "600px", objectFit: "contain" }}
                        />
                    </motion.div>

                    {/* Right Side Form */}
                    <motion.div
                        className="col-md-6"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        {/* send otp section start */}
                          {!showVerifyOtp && (
                                <motion.div
                                    className="card px-5 py-4 shadow-lg auth-card"
                                    style={{ maxWidth: "500px", borderRadius: "10px" }}
                                    initial="hidden"
                                    animate="visible"
                                    variants={{
                                        hidden: { opacity: 0, scale: 0.9 },
                                        visible: { opacity: 1, scale: 1, transition: { delay: 0.2 } },
                                    }}
                                >
                                    <motion.div className="text-center mb-3" variants={fadeIn} custom={1}>
                                        <img
                                            src={New_Logo}
                                            alt="Skillorea"
                                            className="img-fluid"
                                            style={{ maxWidth: "150px" }}
                                        />
                                    </motion.div>

                                    <motion.h5 className="text-center fw-bold" style={{ color: "#143658" }} variants={fadeIn} custom={2}>
                                        Welcome back!
                                    </motion.h5>
                                    <motion.h5 className="text-start small fw-bold mt-3" style={{ color: "#143658" }} variants={fadeIn} custom={3}>
                                        Login
                                    </motion.h5>
                                    <form onSubmit={send_otp_formik.handleSubmit}>
                                        {/* Mobile Number Input */}
                                        <motion.div className="mb-3 auth-form" variants={fadeIn} custom={4}>
                                            <label className="form-label small mb-2" style={{ color: "#143658" }}>
                                                Enter Mobile Number to login <span className="text-danger">*</span>
                                            </label>
                                            {/* <label className="form-label small text-muted" style={{ color: "#143658" }}>
                                                E-mail address / =Mobile number                                </label> */}
                                            <input
                                                type="tel"
                                                className={`form-control ${send_otp_formik.touched.phoneNumber && send_otp_formik.errors.phoneNumber ? 'is-invalid' : ''}`}
                                                placeholder="Enter Mobile Number"
                                                    value={send_otp_formik.values.phoneNumber}
                                                onChange={(e) => {
                                                        const value = e.target.value.replace(/\D/g, ""); // Remove non-numeric characters
                                                        if (value.length <= 10) {
                                                            send_otp_formik.setFieldValue("phoneNumber", value);
                                                        }
                                                }}
                                                onBlur={send_otp_formik.handleBlur}                                       
                                                maxLength="10"
                                                inputMode="numeric"
                                                pattern="[0-9]{10}"
                                                style={{
                                                    backgroundColor: "transparent",
                                                    border: "1px solid #143658",
                                                }}                                 
                                            />
                                                {send_otp_formik.touched.phoneNumber &&
                                                    send_otp_formik.errors.phoneNumber && (
                                                        <div className="text-danger small mt-1">
                                                            {send_otp_formik.errors.phoneNumber}
                                                        </div>
                                                    )}
                                        </motion.div>
                                        <motion.button
                                                type="submit"
                                                className="btn"
                                                style={{
                                                    padding: '10px 20px',
                                                    backgroundColor: '#170645',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '10px',
                                                    fontSize: '14px',
                                                    fontWeight: '500',
                                                    cursor: otp_processing ? 'not-allowed' : 'pointer',
                                                    width: '100%',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: '8px',
                                                }}
                                                variants={fadeIn}
                                                custom={5}
                                                disabled={otp_processing}
                                            >
                                                {otp_processing ? (
                                                    <>
                                                        <FaSpinner className="animate-spin" />
                                                        Processing...
                                                    </>
                                                ) : (
                                                    "Get Otp"
                                                )}
                                            </motion.button>
                                    </form>

                                    <motion.div
                                        className="text-center mt-4 d-flex justify-content-end align-items-center"
                                        variants={fadeIn}
                                        custom={6}
                                    >

                                       <span 
  className="text-muted small fw-semibold" 
  style={{ cursor: "pointer", color: "#170645" }}
  onClick={() => setShowMouPdf(true)}
>
  New to Skillorea? Sign Up
</span>

                                    </motion.div>

                                    <motion.div className="d-flex align-items-center my-4" variants={fadeIn} custom={7}>
                                        <div className="flex-grow-1 border-top"></div>
                                        <span className="mx-2 text-muted small">OR</span>
                                        <div className="flex-grow-1 border-top"></div>
                                    </motion.div>

                                    <motion.button className="btn"
                                        style={{
                                            padding: '10px 20px',
                                            backgroundColor: '#170645',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '10px',
                                            fontSize: '14px',
                                            fontWeight: '500',
                                            cursor: 'pointer',
                                            width: '100%',
                                        }} variants={fadeIn} custom={8}
                                        
                                                            onClick={() => navigate("/vendor/login")}
                                        
                                        >
                                        Sign In with Password
                                    </motion.button>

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
                                        >
                                            Customer Support
                                        </MotionLink>
                                        <span className="divider-vertical mx-2"></span>
                                        <motion.a
                                            href="/terms-condition"
                                            className="text-decoration-none small"
                                            style={{ color: "#170645" }}
                                            variants={fadeIn}
                                            custom={11}
                                        >
                                            Terms of Service
                                        </motion.a>
                                    </motion.footer>
                                </motion.div> 
                        )}
                         {/* send otp section end */}

                         {showVerifyOtp && (
                            <motion.div
                                                        className="card px-5 py-4 shadow-lg auth-card"
                                                        style={{ maxWidth: "500px", borderRadius: "10px" }}
                                                        initial="hidden"
                                                        animate="visible"
                                                        variants={{
                                                            hidden: { opacity: 0, scale: 0.9 },
                                                            visible: { opacity: 1, scale: 1, transition: { delay: 0.2 } },
                                                        }}
                                                    >
                                                        <motion.div className="text-center mb-3" variants={fadeIn} custom={1}>
                                                            <img
                                                                src={New_Logo}
                                                                alt="Skillorea"
                                                                className="img-fluid"
                                                                style={{ maxWidth: "150px" }}
                                                            />
                                                        </motion.div>
                            
                                                        <motion.h5 className="text-center fw-bold" style={{ color: "#143658" }} variants={fadeIn} custom={2}>
                                                            Welcome back!
                                                        </motion.h5>
                                                        <motion.h5 className="text-start small fw-bold mt-3" style={{ color: "#143658" }} variants={fadeIn} custom={3}>
                                                            Login
                                                        </motion.h5>
                            
                                                        {/* Email Input */}
                                                        <form onSubmit={verify_otp_formik.handleSubmit}>
                                                                <motion.div className="mb-3 auth-form" variants={fadeIn} custom={4}>
                                                                    <label className="form-label small mb-4" style={{ color: "#143658" }}>
                                                                        Enter the One-Time Password (OTP) sent to your
                                                                        registered mobile number/email.                                </label>
                                                                    {/* <label className="form-label small text-muted" style={{ color: "#143658" }}>
                                                                        OTP                            </label>
                                                                    <div class="otp-wrapper">
                                                                        <input type="text" maxlength="1" class="otp-input" />
                                                                        <input type="text" maxlength="1" class="otp-input" />
                                                                        <input type="text" maxlength="1" class="otp-input" />
                                                                        <input type="text" maxlength="1" class="otp-input" />
                                                                        <input type="text" maxlength="1" class="otp-input" />
                                                                        <input type="text" maxlength="1" class="otp-input" />
                                                                    </div> */}

                                                                    <div id="otp" className="inputs d-flex flex-row justify-content-center mt-2">
                                                                        {otp.map((_, index) => (
                                                                            <input
                                                                                key={index}
                                                                                ref={inputRefs[index]}
                                                                                className="m-2 text-center form-control rounded"
                                                                                type="text"
                                                                                pattern="[0-9]*"
                                                                                inputMode="numeric"
                                                                                maxLength="1"
                                                                                style={{ padding: "12px" }}
                                                                                value={otp[index]}
                                                                                onInput={(e) => handleInput(e, index)}
                                                                                onKeyDown={(e) => handleKeyDown(e, index)}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                        {verify_otp_formik.touched.otp && verify_otp_formik.errors.otp && (
                                                                            <div className="text-danger text-center mt-2">{verify_otp_formik.errors.otp}</div>
                                                                        )}
                                                                    
                                                                </motion.div>         
                                    
                                                                <motion.button
                                                                    className="btn mt-4"
                                                                    style={{
                                                                        padding: '10px 20px',
                                                                        backgroundColor: '#170645',
                                                                        color: 'white',
                                                                        border: 'none',
                                                                        borderRadius: '10px',
                                                                        fontSize: '14px',
                                                                        fontWeight: '500',
                                                                        cursor: otp_processing ? 'not-allowed' : 'pointer',
                                                                        width: '100%',
                                                                    }}
                                                                    onClick={verify_otp_formik.handleSubmit}
                                                                    variants={fadeIn}
                                                                    custom={5}
                                                                    disabled={verify_otp_loading}
                                                                    // onClick={() => (window.location.href = "/vendor/login")}
                                                                >
                                                                      {otp_processing ? (
                                                                        <>
                                                                            <FaSpinner className="animate-spin mx-2" />
                                                                            Processing...
                                                                        </>
                                                                    ) : (
                                                                        "Sign In"
                                                                    )}
                                                                </motion.button>
                                                        </form>
                            
                                                        <motion.div
                                                            className="text-center mt-4 d-flex justify-content-between align-items-center"
                                                            variants={fadeIn}
                                                            custom={6}
                                                        >
                                                         <span
    className={`small fw-semibold ${resendDisabled ? 'text-muted' : ''}`}
    style={{ 
        color: resendDisabled ? "#6c757d" : "#170645", 
        cursor: resendDisabled ? "not-allowed" : "pointer" 
    }}
    onClick={handleResendOtp}
>
    Resend
    {resendTimer > 0 && (
    <span className="text-muted text-decoration-none ms-1">
        {formatTimer(resendTimer)}
    </span>
)}
</span>


                                                            <span className="text-muted small fw-semibold">
                                                                New to Logger? <a href="/vendor/register" style={{ color: "#170645" }}>Sign Up</a>
                                                            </span>
                                                        </motion.div>
                            
                                                        <motion.div className="d-flex align-items-center my-4" variants={fadeIn} custom={7}>
                                                            <div className="flex-grow-1 border-top"></div>
                                                            <span className="mx-2 text-muted small">OR</span>
                                                            <div className="flex-grow-1 border-top"></div>
                                                        </motion.div>
                            
                                                        <motion.button
                                                            className="btn"
                                                            style={{
                                                                padding: '10px 20px',
                                                                backgroundColor: '#170645',
                                                                color: 'white',
                                                                border: 'none',
                                                                borderRadius: '10px',
                                                                fontSize: '14px',
                                                                fontWeight: '500',
                                                                cursor: 'pointer',
                                                                width: '100%',
                                                            }}
                                                            variants={fadeIn}
                                                            custom={8}
                                                            onClick={() => navigate("/vendor/login")}
                                                        >
                                                            Sign In with Password
                                                        </motion.button>                          
                                                
                            
                                                    </motion.div>

                         )}
                    </motion.div>
                </div>
            </div>
              <MouPdfViewer
        show={showMouPdf}
        onHide={() => setShowMouPdf(false)}
        selectedRowData={null}
        showContinueButton={true}
        redirectPath="/login_mou_register"
      />
            <style>

            </style>
        </div>
    );
}

export default Vendor_Login_With_Otp;
