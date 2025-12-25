import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import "bootstrap/dist/css/bootstrap.min.css";
import Vendor from "../../assets/images/auth_images/vendor.png";
import Rocket from "../../assets/images/auth_images/rocket.png";
import New_Logo from "../../assets/images/logos/new_logo.png";
import "../../styles/auth.css";
function Vendor_Otp_Login() {
    const [showPassword, setShowPassword] = useState(false);

    const fadeIn = {
        hidden: { opacity: 0, y: 20 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: { delay: i * 0.2 },
        }),
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // handle login here
    };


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
                            <motion.div className="mb-3 auth-form" variants={fadeIn} custom={4}>
                                <label className="form-label small mb-4" style={{ color: "#143658" }}>
                                    Enter the One-Time Password (OTP) sent to your
                                    registered mobile number/email.                                </label>
                                <label className="form-label small text-muted" style={{ color: "#143658" }}>
                                    OTP                            </label>
                                <div class="otp-wrapper">
                                    <input type="text" maxlength="1" class="otp-input" />
                                    <input type="text" maxlength="1" class="otp-input" />
                                    <input type="text" maxlength="1" class="otp-input" />
                                    <input type="text" maxlength="1" class="otp-input" />
                                    <input type="text" maxlength="1" class="otp-input" />
                                    <input type="text" maxlength="1" class="otp-input" />
                                </div>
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
                                    cursor: 'pointer',
                                    width: '100%',
                                }}
                                variants={fadeIn}
                                custom={5}
                                onClick={() => (window.location.href = "/vendor/login")}
                            >
                                Sign In
                            </motion.button>

                            <motion.div
                                className="text-center mt-4 d-flex justify-content-between align-items-center"
                                variants={fadeIn}
                                custom={6}
                            >
                                <span className="small fw-semibold" style={{ color: "#170645" }}>
                                    Resend <a href="/vendor/register" className="text-muted text-decoration-none ms-1">00:30</a>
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
                            >
                                Sign In with Password
                            </motion.button>

                            {/* <motion.footer
                                className="footer d-flex justify-content-center py-3 mt-md-0 mt-lg-2 mt-xl-2"
                                variants={fadeIn}
                                custom={9}
                            >
                                <motion.a
                                    href="/login/customer-support"
                                    className="text-decoration-none me-3 small"
                                    style={{ color: "#170645" }}
                                    variants={fadeIn}
                                    custom={10}
                                >
                                    Customer Support
                                </motion.a>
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
                            </motion.footer> */}

                        </motion.div>
                    </motion.div>
                </div>
            </div>
            <style>
                {`
            .otp-label {
                font-size: 14px;
                color: gray;
                margin-bottom: 10px;
                }

                .otp-input {
                width: 50px;
                height: 50px;
                border: 1px solid #5f4b8b;
                border-radius: 12px;
                text-align: center;
                font-size: 20px;
                background-color: #faf8ff;
                color: #333;
                }

                .otp-input:focus {
                border: 2px solid #5f4b8b;
                outline: none;
                }

                .otp-wrapper {
                display: flex;
                gap: 12px;
                justify-content: space-between;
                }`}
            </style>
        </div>
    );
}

export default Vendor_Otp_Login;
