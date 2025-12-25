import React, { useState,useEffect } from "react";
import "../../styles/dashboard.css";
import { FaPhone, FaComments, FaEnvelope } from "react-icons/fa";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/authController.jsx";
import {vendor_issue_list,vendor_customer_support} from "../../redux/slice/vendorSlice"
import { useDispatch, useSelector } from "react-redux";
import { toastError, toastSuccess } from "../../utils/vendor_validation_schema/toasters";
import { useFormik } from "formik";
import { login_customer_support_validation_schema } from "../../utils/vendor_validation_schema/validationSchema.js";

const Login_Customer_Support = () => {

  // const [issues, setIssues] = useState([]);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  // const [error, setError] = useState(null);
  const [trigger, setTrigger] = useState(false); // You used setTrigger in createCustomerSupport, I added it here

  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    mobile: "",
    issue: "",
    message: "",
  });

   const [issueList, setIssueList] = useState([]);
    const [selectedIssue, setSelectedIssue] = useState("");
    const [customIssue, setCustomIssue] = useState("");

    useEffect(() => {
        const fetch_Issue_List_Data = async () => {
            try {
                const response = await dispatch(vendor_issue_list());
                setIssueList(response?.payload || []);
            } catch (error) {
                console.error('Error fetching issue list:', error);
            }
        };

        fetch_Issue_List_Data();
    }, [dispatch]);


    const handleIssueChange = (e) => {
        setSelectedIssue(e.target.value);
        if (e.target.value !== "other") {
            setCustomIssue(""); // Reset custom issue if not selected
        }
    };

    const formik = useFormik({
        initialValues: {
            name: '',
            email: '',
            mobile: '',
            issue: '',
            message: '',
        },
        validationSchema: login_customer_support_validation_schema,

        onSubmit: async (values, { resetForm }) => {
            try {
              setLoading(true)
                const formData = new FormData();
                formData.append("name", values.name);
                formData.append("email", values.email);
                formData.append("mobile", values.mobile);
                formData.append("issue", values.issue);
                formData.append("message", values.message);

                const result = await dispatch(vendor_customer_support(formData));
                if (vendor_customer_support.fulfilled.match(result)) {
                    const { statusCode, message } = result.payload;
                    if (statusCode === 201) {
                        toastSuccess(message || "Support request submitted successfully.");
                        resetForm(); // Clear the form if needed
                    } else if (statusCode === 401) {
                        if (message.includes("Email already exists")) {
                            toastError("Email already exists.");
                            formik.setFieldValue("email", ""); // Clear email
                        } else if (message.includes("Mobile number already exists")) {
                            toastError("Mobile number already exists.");
                            formik.setFieldValue("mobile", ""); // Corrected key
                        } else {
                            toastError(message || "Failed to submit support request.");
                        }
                    } else if (statusCode === 500) {
                        toastError(message || "Something went wrong. Please try again.");
                    } else {
                        toastError(message || "Failed to submit support request.");
                    }

                } else if (create_customer_support_data.rejected.match(result)) {
                    const { statusCode, message } = result.payload || {};
                    toastError(message || "Failed to submit support request.");
                }

            } catch (error) {
                console.error("Unexpected Error:", error);
                // toastError("An unexpected error occurred.");
            } finally{
              setLoading(false)
            }
        },
    });



  return (
    <>
      <div id="page-content-wrapper">
        <Container className="my-5">
          <div className="my-1 text-center d-flex justify-content-between">
            <p className="fw-bold fs-5" style={{ color: "#170645" }}>
              <img src="/images/logo/new_logo.png" alt="" className="logo" />
            </p>
            <div className="text-center">
              <Link
                to="/login"
                className="btn px-4 me-2 py-2"
                style={{
                  background: "#170645",
                  color: "#fff",
                  fontSize: "14px",
                }}
              >
                Login
              </Link>
            </div>
          </div>

          <Row className="rounded-3 p-4 bg-white">
            {/* Left Side - Contact Info */}
            <Col md={5} className="pe-md-5 mb-4 mb-md-0">
              <h5 className="fw-bold mb-3">Contact Us</h5>
              <p className="text-muted mb-4">
                We're here to answer any queries you may have about Skillorea. For immediate assistance, please fill out the form provided or contact us directly by phone or email. Our team is dedicated to providing you with a smooth and productive learning experience.
              </p>

              <div className="d-flex align-items-center mb-3">
                <div className="icon-circle me-3">
                  <FaPhone />
                </div>
                <a
                  href="tel: +91 99 40 50 60 90"
                  className="small text-decoration-none text-dark"
                >
                  +91 99 40 50 60 90
                </a>
              </div>

              <div className="d-flex align-items-center mb-3">
                <div className="icon-circle me-3">
                  <FaEnvelope />
                </div>
                <a
                  href="mailto:info@skillorea.com"
                  className="small text-decoration-none text-dark"
                >
                  info@skillorea.com
                </a>
              </div>
            </Col>

            {/* Right Side - Form */}
            <Col md={7}>
              <Form onSubmit={formik.handleSubmit}>
                <Row>
                  <Col md={6} className="mb-3">
                    <label htmlFor="" className="small mb-2">
                      Name <span className="text-danger fs-6">*</span>
                    </label>
                    <Form.Control
                      className="form-control form-control-lg"
                      type="text"
                      placeholder="Enter your Name"
                      name="name"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.name}
                    />
                    {formik.errors.name && formik.touched.name && (
                      <p className="text-danger text-start my-1" style={{ fontSize: "12px" }}>
                        {formik.errors.name}
                      </p>
                    )}
                  </Col>

                  <Col md={6} className="mb-3">
                    <label htmlFor="" className="small mb-2">
                      Mobile Number <span className="text-danger fs-6">*</span>
                    </label>
                    <div className="input-group">
                      <span
                        className="input-group-text bg-white align-items-center"
                        style={{
                          fontSize: "1rem",
                          padding: "0.5rem 0.75rem",
                        }}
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
                        name="mobile"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.mobile}
                        maxLength={10}
                        onKeyDown={(e) => {
                          const isAllowedKey = [
                            "Backspace",
                            "Delete",
                            "ArrowLeft",
                            "ArrowRight",
                            "Tab",
                          ].includes(e.key);

                          if (isAllowedKey) return;

                          if (!/^\d$/.test(e.key)) {
                            e.preventDefault();
                            return;
                          }

                          if (
                            formik.values.mobile.length === 0 &&
                            !/^[6-9]$/.test(e.key)
                          ) {
                            e.preventDefault();
                          }
                        }}
                      />
                    </div>
                    {formik.errors.mobile && formik.touched.mobile && (
                      <p className="text-danger text-start my-1" style={{ fontSize: "12px" }}>
                        {formik.errors.mobile}
                      </p>
                    )}
                  </Col>
                </Row>

                <Row>
                  <Col md={6} className="mb-3">
                    <label htmlFor="" className="small mb-2">
                      Email <span className="text-danger fs-6">*</span>
                    </label>
                    <Form.Control
                      className="form-control form-control-lg"
                      type="email"
                      placeholder="Enter Email address"
                      name="email"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.email}
                    />
                    {formik.errors.email && formik.touched.email && (
                      <p className="text-danger text-start my-1" style={{ fontSize: "12px" }}>
                        {formik.errors.email}
                      </p>
                    )}
                  </Col>

                  <Col md={6} className="mb-3">
                    <Form.Group className="mb-3">
                      <label htmlFor="" className="small mb-2">
                        Notes <span className="text-danger fs-6">*</span>
                      </label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        placeholder="Enter a notes"
                        maxLength={200}
                        name="message"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.message}
                      />
                      {formik.errors.message && formik.touched.message && (
                        <p className="text-danger text-start my-1" style={{ fontSize: "12px" }}>
                          {formik.errors.message}
                        </p>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                <div className="d-flex justify-content-end">
                  <Button
                    type="submit"
                    style={{
                      padding: "10px 0",
                      width: "350px",
                      backgroundColor: "#06103B",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                    }}
                    disabled={loading}
                  >
                    {loading && (
                      <div
                        className="spinner-border spinner-border-sm"
                        role="status"
                        style={{ color: "white" }}
                      />
                    )}
                    Send a request
                  </Button>
                </div>
              </Form>
            </Col>
          </Row>
        </Container>
      </div>

      <style>
        {`
        .icon-circle {
          width: 40px;
          height: 40px;
          background-color: #f2f2f2 !important;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2b2b2b;
          font-size: 16px;
          box-shadow: 4.0px 3.0px 8.0px hsl(0deg 0% 0% / 0.20);
        }
        .submit-btn {
          background-color: #0c0c55;
          border: none;
          color: #fff;
          font-weight: 500;
          padding: 12px 0;
          border-radius: 5px;
        }
        .submit-btn:hover {
          background-color: #000040;
        }
        `}
      </style>
    </>
  );
};



export default Login_Customer_Support;
