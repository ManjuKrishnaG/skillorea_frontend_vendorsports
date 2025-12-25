import React, { useState, useEffect, useRef } from "react";
import Navbar from "../../layouts/navbar.jsx";
import Sidebar from "../../layouts/sidebar.jsx";
import "../../styles/dashboard.css";
import { useDispatch } from "react-redux";
import html2pdf from "html2pdf.js";
import { vendor_mou_pdf } from "../../api_services/apiConfig.js";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { toastSuccess } from "../../utils/vendor_validation_schema/toastUtils.js";
import { useNavigate, useLocation } from "react-router-dom";
import Vendor from "../../assets/images/auth_images/vendor.png";
import { Link } from "react-router-dom";
import { create_vendor_mou } from "../../redux/slice/vendorSlice.js";
import { toastError } from "../../utils/vendor_validation_schema/toasters.js";

const Underline = ({ children }) => (
  <span
    style={{
      display: "inline-block",
      position: "relative",
      paddingBottom: "5px", // 👈 gap between text and underline
      fontWeight: "500",
      whiteSpace: "nowrap",
    }}
  >
    {children || <>&nbsp;</>}
    <span
      style={{
        position: "absolute",
        left: 0,
        bottom: 0,
        width: "100%",
        height: "1px",
        backgroundColor: "black",
      }}
    />
  </span>
);

const Mou_Preview = () => {
  const [isToggled, setIsToggled] = useState(false);
  const dispatch = useDispatch();
  const pdfRef = useRef();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const toggleSidebar = () => {
    setIsToggled((prev) => !prev);
  };

  const location = useLocation();

  // 🔧 CHANGED: Extract form data from location.state
  const formState = location.state || {};
  const {
    date = "",
    month,
    monthNumber,
    day,
    year,
    organization = "",
    academy_name = "",
    signingAuthority_Name = "",
    vendor_name = "",
    designation = "",
    mobile_number = "",
    email = "",
    address = "",
    referred_by_name = "",
  } = formState;

  const handleDownloadPDF = () => {
    const element = pdfRef.current;
    const opt = {
      margin: 0.5,
      filename: "MoU.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(element).save(); // ✅ This will work
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Vendor MoU",
          text: "Here is the MoU preview.",
          url: shareUrl,
        });
      } catch (error) {
        console.error("Sharing failed", error);
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      alert("Link copied to clipboard!");
    }
  };

  const handleSubmit = async () => {
    try {
      // Show loading state
      setLoading(true); // Assuming you have a loading state
      const formINFO = new FormData();
      // Add other form data (adjust these based on your actual form fields)
      formINFO.append("date", date);
      formINFO.append("month", month);
      formINFO.append("year", year);
      formINFO.append("organization", organization);
      formINFO.append("address", address);
      formINFO.append("academy_name", academy_name);
      formINFO.append("email", email);
      formINFO.append("signingAuthority_Name", signingAuthority_Name);
      formINFO.append("designation", designation);
      formINFO.append("mobile_number", mobile_number);
      formINFO.append("referred_by_name", referred_by_name);
      // formINFO.append("vendor_name", vendor_name)

      const response = await dispatch(create_vendor_mou(formINFO));
      if (response.payload.statusCode === 201) {
        toastSuccess("MOU Created Successfully!");
        navigate("/login");
      } else {
        toastError(response.payload.message || "Registration failed");
        throw new Error(response.message || "Submission failed");
      }
    } catch (error) {
      console.error("Error submitting MOU:", error);
    } finally {
      setLoading(false);
    }
  };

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
        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-8">
              <div
                ref={pdfRef}
                className="bg-white px-4 py-4 mt-4 rounded-4"
                style={{
                  fontFamily: "Times New Roman, serif",
                  fontSize: "12pt",
                  lineHeight: "1.6",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-4">
                  <h5 className="fw-bold">MOU Preview</h5>
                  <div>
                    {/* <div className="d-flex justify-content-center align-items-center gap-3">
                      <button
                        onClick={handleDownloadPDF}
                        className="text-white rounded-2 px-3 py-2 w-100"
                        style={{
                          backgroundColor: "#06103B",
                          border: "none",
                          width: "120px",
                          fontSize: "14px",
                          fontWeight: 600,
                        }}
                      >
                        Download
                      </button>
                      <button
                        onClick={handleShare}
                        className="text-white rounded-2 px-3 py-2 w-100"
                        style={{
                          backgroundColor: "#06103B",
                          border: "none",
                          width: "120px",
                          fontSize: "14px",
                          fontWeight: 600,
                        }}
                      >
                        Share
                      </button>
                    </div> */}
                    <div
                      style={{
                        // background: "",
                        cursor: "pointer",
                        color: "#1A004D",
                        fontSize: "14px",
                        borderRadius: "8px",
                      }}
                      className="text-decoration-none fw-semibold"
                      onClick={() => {
                        if (formState) {
                          navigate("/login_mou_register", {
                            state: { form: formState },
                          });
                        } else {
                          navigate("/login_mou_register");
                        }
                      }}
                    >
                      <i className="fa-solid fa-arrow-left me-1"></i> Back
                    </div>
                  </div>
                </div>
                <div className="custom-scroll-section">
                  <div className="text-center mb-5">
                    <div className="fw-bold fs-5 mb-3">
                      MEMORANDUM OF UNDERSTANDING (MOU)
                    </div>
                    <div className="fw-bold fs-5 mb-2">BETWEEN</div>
                    <div className="fw-bold fs-5 mb-2">
                      BR ACADEMY PRIVATE LTD, COIMBATORE
                    </div>
                    <div className="fw-bold fs-5 mb-2">AND</div>
                    <div className="my-4 text-center">
                      <span className="fw-bold">
                        -----------------------------------------------
                      </span>
                    </div>
                  </div>

                  {/* <div className="text-center fw-bold fs-5 mb-4">
                    MEMORANDUM OF UNDERSTANDING
                  </div> */}

                  {/* Section 1 */}
                  <div className="mb-4">
                    <div className="fw-bold mb-3">1. Parties</div>
                    <p>
                      This MoU is made on this{" "}
                      <Underline width="30px">{day}</Underline> day of{" "}
                      <Underline width="80px">{month}</Underline>, {year}{" "}
                      between the following parties:-
                    </p>
                    <p>
                      BR Academy Private Ltd., an educational technology company
                      focused on providing Sports & Arts education and training
                      programs for school children, with its principal place of
                      business at RSV Towers, 1247 Mettupalayam Road, Near
                      Saibaba Temple, Coimbatore. 641 043 hereinafter referred
                      to as “EduTech”.
                    </p>
                    <p>
                      <Underline>{organization}</Underline>, an organization
                      that owns and operates sports, arts training facilities,
                      coaching staff, and related services, with its principal
                      place of business at{" "}
                      <Underline>
                        <span>{address}</span>
                      </Underline>
                      , <Underline>{academy_name}</Underline>,{" "}
                      <Underline>{email}</Underline>, hereinafter referred to as
                      “Sports Platform”.
                    </p>
                  </div>

                  {/* Section 2 */}
                  <div className="mb-4">
                    <div className="fw-bold mb-3">2. Purpose</div>
                    <p>
                      The purpose of this MoU is to establish a collaborative
                      partnership to promote and deliver{" "}
                      <strong>sports education and Arts activities</strong>{" "}
                      through the <strong>Skillorea™ App</strong>, using the
                      Sports Platform's physical infrastructure and coaching
                      expertise.
                    </p>
                    <ul>
                      <li>
                        Develop and deliver blended sports and Arts training
                        programs (on-field training).
                      </li>
                      <li>
                        Provide access to quality coaches, Sports & Arts
                        facilities, and resources for school students.
                      </li>
                      <li>
                        Promote physical education, fitness, and sports and Arts
                        skills among school children.
                      </li>
                    </ul>
                  </div>

                  {/* Section 3 */}
                  <div className="mb-4">
                    <div className="fw-bold mb-3">
                      3. Scope of Collaboration
                    </div>
                    <p className="fw-bold">BR Academy shall:</p>
                    <ul>
                      <li>
                        Provide leads through digital mode to access your sports
                        and Arts academy.
                      </li>
                      <li>
                        Facilitate online registration, scheduling, and progress
                        tracking for students.
                      </li>
                      <li>
                        Promote programs through its Skillorea™ App and other
                        channels.
                      </li>
                    </ul>
                    <p className="fw-bold">Sports & Arts Platform shall:</p>
                    <ul>
                      <li>
                        Provide qualified coaches and trainers for on-field
                        sessions.
                      </li>
                      <li>
                        Make sports grounds, equipment, and facilities available
                        as scheduled.
                      </li>
                      <li>
                        Ensure safety and well-being of students during physical
                        activities.
                      </li>
                      <li>
                        Medical expenses for members during visits will be borne
                        by the sending party.
                      </li>
                    </ul>
                    <p className="fw-bold">Both Parties shall:</p>
                    <ul>
                      <li>Conduct regular assessments and feedback.</li>
                      <li>
                        Organize competitions, camps, and events mutually.
                      </li>
                      <li>Resolve disputes amicably through consultations.</li>
                    </ul>
                  </div>

                  {/* Section 4 */}
                  <div className="mb-4">
                    <div className="fw-bold mb-3">4. Financial Arrangement</div>
                    <ul>
                      <li>
                        Rs.100 per student per visit (1 hour/day, 20 hrs/month).
                      </li>
                      <li>
                        Marketing and other expenses will not be deducted.
                      </li>
                      <li>
                        Monthly settlements by 10<sup>th</sup> through
                        electronic mode.
                      </li>
                    </ul>
                  </div>

                  {/* Section 5 */}
                  <div className="mb-4">
                    <div className="fw-bold mb-3">5. Confidentiality</div>
                    <p>
                      Parties will maintain confidentiality regarding data,
                      content, and finances during the MoU.
                    </p>
                  </div>

                  {/* Section 6 */}
                  <div className="mb-4">
                    <div className="fw-bold mb-3">
                      6. Duration and Termination
                    </div>
                    <ul>
                      <li>Valid for 3 years from signing date.</li>
                      <li>60 days’ notice for termination by either party.</li>
                      <li>Immediate termination on legal/material breach.</li>
                    </ul>
                  </div>

                  {/* Section 7 */}
                  <div className="mb-4">
                    <div className="fw-bold mb-3">7. General Provisions</div>
                    <ul>
                      <li>
                        This MoU shows intent but is not legally binding except
                        confidentiality & financial terms.
                      </li>
                      <li>
                        Any additional operational or licensing agreements will
                        be made separately.
                      </li>
                    </ul>
                  </div>

                  {/* Signatures */}
                  <div className="mt-5">
                    <div className="fw-bold mb-3">Signed by:</div>
                    <div className="mb-3">
                      <div className="fw-bold mb-3">
                        For BR Academy Private Ltd:
                      </div>
                      <div className="row g-3">
                        <div className="col-5">
                          <div className="row mb-2">
                            <div className="col-4 small">Name</div>
                            <div className="col-1">:</div>
                            <div className="col-7 small">Vimalakannan N</div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-4 small">Designation</div>
                            <div className="col-1">:</div>
                            <div className="col-7 small">Director</div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-4 small">Date: </div>
                            <div className="col-1">:</div>
                            <div className="col-7 small">
                              {" "}
                              <Underline>
                                {day}/{monthNumber}/{year}
                              </Underline>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* <div>
                    Signature: <Underline  />
                  </div> */}
                      <div></div>
                    </div>
                    <div>
                      <div className="fw-bold mb-3">
                        For Sports or Arts Academy:
                      </div>
                      <div className="row g-3 ">
                        <div className="col-7">
                          <div className="row mb-2">
                            <div className="col-5 small">Academy Name</div>
                            <div className="col-1">:</div>
                            <div className="col-6 small">
                              <Underline>{academy_name}</Underline>
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-5 small">
                              Signing Authority Name
                            </div>
                            <div className="col-1">:</div>
                            <div className="col-6 small">
                              <Underline>{signingAuthority_Name}</Underline>
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-5 small"> Designation</div>
                            <div className="col-1">:</div>
                            <div className="col-6 small">
                              <Underline>{designation}</Underline>
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-5 small">Date </div>
                            <div className="col-1">:</div>
                            <div className="col-6 small">
                              <Underline>
                                {day}/{monthNumber}/{year}
                              </Underline>
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-5 small">Mobile No</div>
                            <div className="col-1">:</div>
                            <div className="col-6 small">
                              <Underline>{mobile_number}</Underline>
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-5 small">Email ID</div>
                            <div className="col-1">:</div>
                            <div className="col-6 small">
                              <Underline width="250px">{email}</Underline>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div></div>
                      {/* <div>
                    Signature: <Underline  />
                  </div> */}
                    </div>
                  </div>

                  <div className="text-center w-100">
                    <button
                      className="btn mt-3"
                      style={{
                        backgroundColor: "#06103B",
                        border: "none",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#fff",
                        whiteSpace: "nowrap", // prevent line breaks
                        textAlign: "center", // center text if wider
                        overflow: "hidden", // optional: prevent overflow
                      }}
                      disabled={loading}
                      onClick={handleSubmit}
                    >
                      {loading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>
        {`
      .custom-scroll-section {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 10px;
  scrollbar-width: none; 
}

.custom-scroll-section::-webkit-scrollbar {
  width: 0px;
  background: transparent; /* Hide scrollbar */
}
      `}
      </style>
    </>
    // </div>
  );
};

export default Mou_Preview;
