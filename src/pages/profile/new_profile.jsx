import React, { useEffect, useState, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { Tab, Nav, Row, Col, Button, Modal } from "react-bootstrap";
import {
  FaRegImage,
  FaWhatsapp,
  FaInstagram,
  FaFacebook,
  FaLinkedin,
  FaUser,
  FaUniversity,
  FaEdit,
  FaCopy,
  FaShareAlt,
} from "react-icons/fa";
import { useAuth } from "../../hooks/authController.jsx";
import { Link } from "react-router-dom";
import { vendor_get_profile_data, sendotpforvendor, verifyvendorotp,sendotpforemail,verifyvendorotpforemail,update_mobile_no,vendor_edit_get_profile_data } from "../../redux/slice/vendorSlice.js";
// import { toastError } from "../../utils/toastUtils.js";
import { useDispatch } from "react-redux";
// import { toastSuccess, toastError } from "../../utils/toastUtils.js";
import { toastError, toastSuccess } from "../../utils/vendor_validation_schema/toasters.js";
import { BsFillPatchCheckFill } from "react-icons/bs";


const Vendor_Profile = () => {
  const { user, fetchUser } = useAuth();
  const [imageError, setImageError] = useState("");
  const [isToggled, setIsToggled] = React.useState(false);

  const toggleSidebar = () => {
    setIsToggled((prev) => !prev);
  };
  const [activeTab, setActiveTab] = useState("personal");

  const referralLink = "https://www.skillorea.test.ktig.info/";

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    alert("Link copied!");
  };

  const [showModal, setShowModal] = useState(false);

  const [currentImage, setCurrentImage] = useState("");

  const handleViewImage = (imgUrl) => {
    setCurrentImage(imgUrl);
    setShowModal(true);
  };

  const [showTooltip, setShowTooltip] = useState(false);

  const toggleTooltip = () => {
    setShowTooltip(!showTooltip);
  };

  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleClose = () => setShowUploadModal(false);

  const userFields = [
    { label: "Full Name", key: "vendor_name" },
    { label: "Email Id", key: "email" },
    { label: "Mobile Number", key: "mobile_number" },
  { label: "User Role", key: "role" }
    ];

  const fileInputRef = useRef(null);    

  const [previewImage, setPreviewImage] = useState(null);

  const [fileInputKey, setFileInputKey] = useState(Date.now());
  const [is_image_uploading, setIsImageUploading] = useState(false);

  const handleRemovePreview = () => {
   setPreviewImage(null);
   // Force input to reset by changing key
  setFileInputKey(Date.now());
  // Clear the file input manually
  if (fileInputRef.current) {
    fileInputRef.current.value = null;
  }
  };

  const [profileImage, set_profile_image] = useState(null);

  const dispatch = useDispatch();

  const handleFileChange = async (event) => {
    const file = event.target.files[0];

    if (file) {
      const allowedFileTypes = ["image/jpeg", "image/png", "image/jpg"];
      const maxFileSize = 2 * 1024 * 1024; // 2 MB

      if (!allowedFileTypes.includes(file.type)) {
        // toastError("Invalid file type. Only JPEG, PNG, and JPG formats are allowed.");
        setImageError("Invalid file type. Only JPEG, PNG, and JPG formats are allowed.");
        handleRemovePreview();
        return;
      }

      if (file.size > maxFileSize) {
        // toastError("File size exceeds the 2MB limit. Please upload a smaller file.");
        setImageError("File size exceeds the 2MB limit. Please upload a smaller file.");
        handleRemovePreview();
        return;
      }

      // Create preview before API call
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target.result);
      };
      reader.readAsDataURL(file);
      set_profile_image(file); // Call the function to handle the API call
      setImageError(""); // ✅ Clear error on valid file
      //   setButtonText("Processing...");
      //   setButtonVisibility(true);
      //   setIsProcessing(true);


    }
  }; 

const upload_profile_image = async () => {
    if (!previewImage) {
      // toastError("Please select an image to upload.");
      setImageError("Please select an image to upload.");
      return;
    }
    setIsImageUploading(true);
    const formData = new FormData();
    formData.append("profile_image", profileImage);
    formData.append("vendor_id", user?.vendor_id);

    try {
      const response = await dispatch(vendor_edit_get_profile_data(formData))
        console.log("response", response.payload)
      if (response.payload.statusCode === 201) {
        console.log("came")
        toastSuccess("Profile picture updated successfully!");
        setTimeout(() => {
          window.location.reload()
        }, 2000)
        setShowUploadModal(false);
        handleRemovePreview(); // Clear preview after successful upload         
      } else {
        toastError("Failed to update profile picture. P.");
        // Reset preview on failure
        setPreviewImage(null);
      }
    } catch (error) {
      // console.error("Error updating profile picture:", error);
      toastError("An error occurred while updating the profile picture.");
      // Reset preview on error
      setPreviewImage(null);
    } finally {
      // setButtonText("Save changes");
      setIsImageUploading(false);
    }
  }


    const profileData = async (vendorId) => {
    if (!vendorId) return;
    try {
      const formData = new FormData();
      formData.append("vendor_id", vendorId);
      const response = await dispatch(vendor_get_profile_data(formData));
  
      if (vendor_get_profile_data.fulfilled.match(response)) {
        
      
      } else {
        toastError(response.payload?.message || "Failed to mark as read");
      }
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };



  
 

  return (
    <div className="dashboard">
      <Navbar toggleSidebar={toggleSidebar} />

      <div id="wrapper" className={isToggled ? "toggled" : ""}>
        <Std_Sidebar isToggled={isToggled} />
        <div id="page-content-wrapper"></div>
        <div className="container-fluid mt-5">
          <h5 className="fw-bold mb-3">My Profile</h5>
          <div
            className="p-4 rounded shadow-sm d-flex align-items-center"
            style={{
              backgroundImage: 'url("/assets/images/banner/banner-image.png")',
              height: "280px",
              backgroundPosition: "center",
            }}
          >
            <div className="d-flex align-items-center">
              <div className="position-relative d-inline-block">
                <img
                  src={user?.profile_image || "/assets/images/logos/new_logo.png"}
                  className="rounded-circle"
                  style={{
                    width: "120px",
                    height: "120px",
                    objectFit: "cover",
                    border: "8px solid #fff",
                  }}
                  alt="Profile"
                  onError={(e) => {
                     e.target.src = "/assets/images/logos/new_logo.png";
                  }}
                  />
                
                <button
                  className="btn btn-light position-absolute"
                  style={{
                    bottom: 0,
                    right: 0,
                    borderRadius: "50%",
                    padding: "6px 10px",
                    boxShadow: "0 0 5px rgba(0,0,0,0.1)",
                  }}
                  onClick={() => setShowUploadModal(true)}
                >
                  <i className="fas fa-edit fs-6"></i>
                </button>
              </div>

              <div className="ms-4">
                <h4 className="mb-0 fw-bold">{user?.vendor_name ? user.vendor_name.charAt(0).toUpperCase() + user.vendor_name.slice(1) : ''}</h4>
                <small>Vendor</small>
              </div>
            </div>
          </div>
            <Modal
            show={showUploadModal}
            onHide={() => setShowUploadModal(false)}
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>Upload Image</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <input key={fileInputKey} type="file" id="fileInput" ref={fileInputRef} accept="image/jpeg, image/png, image/jpg" className="form-control" onChange={handleFileChange} />
              {imageError && (
                <div className="invalid-feedback d-block mt-1">{imageError}</div>
              )}
              {/* Preview + Remove Button */}
              {previewImage && (
                <div className="mt-3 text-center">
                  <img
                    src={previewImage}
                    alt="Preview"
                    style={{ maxWidth: "200px", borderRadius: "8px", objectFit: "cover" }}
                  />
                  <br />
                  <button
                    type="button"
                    className="btn-sm btn-custom-cancel mt-2"
                    onClick={handleRemovePreview}
                    disabled={is_image_uploading}
                  >
                    Remove Image
                  </button>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer className="d-flex justify-content-center">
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
                onClick={handleClose}
                disabled={is_image_uploading}
              >
                Cancel
              </Button>
              <Button
                style={{
                  // padding: "10px 0",
                  padding: "10px 16px",
                  // width: "120px",
                  backgroundColor: "#06103B",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
                onClick={upload_profile_image}
                disabled={is_image_uploading}
              >
                {is_image_uploading ? "Processing Please wait..." : "Upload"}

              </Button>
            </Modal.Footer>
          </Modal>
          {/* Tabs */}
          <Tab.Container
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
          >
            <Nav variant="tabs" className="mt-4 custom-tabs">
              <Nav.Item>
                <Nav.Link
                  eventKey="personal"
                  className="d-flex align-items-center gap-2"
                >
                  <FaUser /> Personal Information
                </Nav.Link>
              </Nav.Item>
              {/* <Nav.Item>
                <Nav.Link
                  eventKey="bank"
                  className="d-flex align-items-center gap-2"
                >
                  <FaUniversity /> Bank Information
                </Nav.Link>
              </Nav.Item> */}
            </Nav>
            <Row>
              <Col xl={10}>
                <Tab.Content className="pt-4">
                  {/* PERSONAL INFO */}
                  <Tab.Pane eventKey="personal">
                    {/* <div className="d-flex align-items-center mb-3">
                      <strong className="me-2">Personal Information</strong>
                      <FaEdit className="text-muted" />
                    </div> */}


                    

                    <div className="row g-3">
                      {userFields.map((field, idx) => {
                        let value = user?.[field.key] || "--";

                        return (
                          <div className="col-md-4" key={idx}>
                            <label
                              className="form-label small fw-semibold "
                              style={{ color: "#939393" }}
                            >
                              {field.label}
                            </label>

                            {field.key === "mobile_number" ? (
                              <div className="input-group">
                                {/* Flag + prefix */}
                                <span
                                  className="input-group-text bg-white align-items-center"
                                  style={{
                                    fontSize: "1rem",
                                    // padding: "0.5rem 0.75rem",
                                    borderTopLeftRadius: "6px",
                                    borderBottomLeftRadius: "6px",
                                  }}
                                >
                                  <img
                                    src="/assets/images/flag.png"
                                    className="me-1"
                                    style={{ width: "15px" }}
                                    alt=""
                                  />
                                  +91
                                </span>

                                {/* Mobile input */}
                                <input
                                  type=""
                                  className="form-control border-end-0"
                                  placeholder="Enter Mobile number"
                                  name="student_mobile_number"

                                  value={user?.[field.key] || ""}
                                  readOnly
                                />

                                {/* Verified icon inside input-group */}
                                <span className="input-group-text bg-white border-0 ">
                                  <BsFillPatchCheckFill color="#28a745" size={18} />
                                </span>
                              </div>

                            ) : field.key === "email" ? (
                              <div className="input-group">
                                <input
                                  type=""
                                  className="form-control fw-medium small border-end-0"
                                  style={{ color: "#939393" }}
                                  value={value}
                                  readOnly
                                />
                                <span className="input-group-text bg-white border-0">
                                  <BsFillPatchCheckFill color="#28a745" size={18} />
                                </span>
                              </div>

                            ) :(
                              <input
                                type="text"
                                className="form-control fw-medium small rounded-2"
                                style={{ color: "#939393",padding:'7px 8px' }}
                                value={value}
                                readOnly
                              />
                            ) }
                          </div>
                        );
                      })}
                    </div>


                    {/* <Row>
                      <Col md={10} className="mt-3">
                        <div className="mt-4">
                          <h6 className="fw-bold">Refer Your Friend</h6>
                          <p className="text-muted small">
                            Invite Your Friends To Skillorea And Earn Rewards
                            When They Sign Up Using Your Referral Link.
                          </p>
                          <div className="d-md-flex align-items-center gap-2">
                            <input
                              type="text"
                              className="form-control mb-2 mb-md-0"
                              value={referralLink}
                              readOnly
                            />

                            <Button
                              type="submit"
                              onClick={handleCopy}
                              style={{
                                width: "190px",
                                backgroundColor: "#06103B",
                                color: "white",
                                border: "none",
                                borderRadius: "4px",
                                fontSize: "14px",
                                fontWeight: "500",
                                cursor: "pointer",
                              }}
                            >
                              <FaCopy /> Copy link
                            </Button>

                            <div
                              style={{
                                position: "relative",
                                display: "inline-block",
                              }}
                            >
                              Share Button
                              <button
                                onClick={toggleTooltip}
                                className="btn ms-2"
                                style={{
                                  backgroundColor: "white",
                                  color: "#111",
                                  border: "1px solid #d1d5db",
                                  borderRadius: "4px",
                                  fontSize: "14px",
                                  fontWeight: "500",
                                  cursor: "pointer",
                                }}
                              >
                                <FaShareAlt />
                              </button>

                              Tooltip
                              {showTooltip && (
                                <div
                                  className="shadow-lg"
                                  style={{
                                    position: "absolute",
                                    bottom: "100%",
                                    right: "-50%",
                                    background:
                                      "linear-gradient(to bottom, #f0f4ff, #fff9ec)",

                                    borderRadius: "10px",
                                    padding: "8px 12px",
                                    display: "flex",
                                    gap: "10px",

                                    zIndex: 999,
                                    marginBottom: "8px",
                                  }}
                                >
                                  <a
                                    href="https://wa.me"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <FaWhatsapp size={20} color="#25D366" />
                                  </a>
                                  <a
                                    href="https://instagram.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <FaInstagram size={20} color="#E1306C" />
                                  </a>
                                  <a
                                    href="https://facebook.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <FaFacebook size={20} color="#1877F2" />
                                  </a>
                                  <a
                                    href="https://linkedin.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <FaLinkedin size={20} color="#0077B5" />
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </Col>
                    </Row> */}

                    <div className="mt-4">
                      {/* <button className="btn btn-outline-danger py-2 px-4">
                        <i class="fa-solid fa-trash"></i>{" "}
                        <span className="small fw-semibold">
                          Delete Account
                        </span>
                      </button> */}
                    </div>
                  </Tab.Pane>

                  {/* BANK INFO */}
                  <Tab.Pane eventKey="bank">
                    <div className="d-flex align-items-center mb-3">
                      <strong className="me-2">Bank Information</strong>
                      <FaEdit className="text-muted" />
                    </div>
                    <div className="row g-3">
                      {[
                        { label: "Holder Name" },
                        { label: "Bank Name" },
                        { label: "Bank Account Name" },
                        { label: "IFSC Code" },
                        { label: "Branch Name" },
                      ].map((item, idx) => (
                        <div className="col-md-4" key={idx}>
                          <label
                            className="form-label small fw-semibold"
                            style={{ color: "#939393" }}
                          >
                            {item.label}
                          </label>
                          <input
                            type="text"
                            className="form-control fw-medium small"
                            style={{ color: "#939393" }}
                            value="Lorem Ipsum"
                            readOnly
                          />
                        </div>
                      ))}
                    </div>

                    <div className="row g-4 pt-4">
                      {[
                        {
                          label: "Pan Image",
                          img: "https://i.pinimg.com/736x/ad/f0/63/adf06327d5bc148360283e0f69d3df43.jpg",
                        },
                        {
                          label: "Aadhar Images",
                          img: "https://i.pinimg.com/736x/24/69/83/246983a725c33409cd88436fb3b609ea.jpg",
                        },
                        {
                          label: "Signature Images",
                          img: "https://i.pinimg.com/736x/04/ae/5a/04ae5a35fb81720251882a7582206281.jpg",
                        },
                      ].map((item, idx) => (
                        <div className="col-md-4" key={idx}>
                          <label
                            className="form-label small fw-semibold"
                            style={{ color: "#939393" }}
                          >
                            {item.label}
                          </label>
                          <div
                            className="d-flex align-items-center gap-2 cursor-pointer"
                            role="button"
                            style={{ color: "#070759" }}
                            onClick={() => handleViewImage(item.img)}
                          >
                            <FaRegImage />
                            <span className="small fw-semibold">
                              View Image
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Image Modal */}
                    <Modal
                      show={showModal}
                      onHide={() => setShowModal(false)}
                      centered
                      size="md"
                    >
                      <Modal.Header closeButton />
                      <Modal.Body className="text-center p-4">
                        <img
                          src={currentImage}
                          alt="Preview"
                          style={{ maxWidth: "100%", maxHeight: "250px" }}
                        />
                      </Modal.Body>
                    </Modal>
                  </Tab.Pane>
                </Tab.Content>
              </Col>
            </Row>
          </Tab.Container>

          {/* === INTERNAL CSS === */}
          <style>{`
        .edit-icon-btn {
          position: absolute;
          bottom: 0;
          right: 10px;
          transform: translateY(30%);
          background: #070759;
          color: #fff;
          border: none;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .edit-icon-btn:hover {
          background: #070759;
        }

        .custom-tabs .nav-link {
          border: none !important;
          color: #939393;
          font-weight: 500;
          background-color: transparent !important;
        }

        .custom-tabs .nav-link.active {
          color: #070759 !important;
          font-weight: bold;
        }

        .custom-tabs .nav-link:hover {
          color: #000;
        }

        .profile-img {
          position: relative;
        }
      `}</style>
        </div>
      </div>
    </div>
  );
};

export default Vendor_Profile;
	