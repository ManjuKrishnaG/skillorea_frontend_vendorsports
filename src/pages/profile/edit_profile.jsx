import React, { useState, useEffect, useRef } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import {
    FaSearch,
    FaFilter,
    FaSortAmountDown,
    FaEye,
    FaDownload
} from "react-icons/fa";
import { vendor_get_slots, vendor_slot_data_list,vendor_edit_get_profile_data } from "../../redux/slice/vendorSlice.js";
import { useAuth } from "../../hooks/authController.jsx";
import { toastSuccess, toastError } from "../../utils/vendor_validation_schema/toastUtils.js";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

const Edit_Profile = () => {
    const [isToggled, setIsToggled] = useState(false);
    const toggleSidebar = () => setIsToggled((prev) => !prev);

    const { user } = useAuth();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [profileData, set_profile_data] = useState([]);
    const [errorMessage, setErrorMessage] = useState("");
    const fileInputRef = useRef(null);
    const [buttonText, setButtonText] = useState("Save changes");
    const [buttonVisibility, setButtonVisibility] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);

    useEffect(() => {
        set_profile_data(user)
    }, [user]);

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
    
        if (file) {
          const allowedFileTypes = ["image/jpeg", "image/png", "image/jpg"];
          const maxFileSize = 2 * 1024 * 1024; // 2 MB
    
          if (!allowedFileTypes.includes(file.type)) {
            setErrorMessage("Invalid file type. Only JPEG, PNG, and JPG formats are allowed.");
            setTimeout(() => setErrorMessage(""), 4000);
            return;
          }
    
          if (file.size > maxFileSize) {
            setErrorMessage("File size exceeds the 2MB limit. Please upload a smaller file.");
            setTimeout(() => setErrorMessage(""), 4000);
            return;
          }
    
          // Create preview before API call
          const reader = new FileReader();
          reader.onload = (e) => {
            setPreviewImage(e.target.result);
          };
          reader.readAsDataURL(file);
          
          setButtonText("Processing...");
          setButtonVisibility(true);
          setIsProcessing(true);
    
          const formData = new FormData();
          formData.append("profile_image", file);
          formData.append("vendor_id", user?.vendor_id);
    
          try {
            const response = await dispatch(vendor_edit_get_profile_data(formData)).unwrap();
            console.log("response", response)
            if (response.statusCode === 201) {
                toastSuccess("Profile picture updated successfully!");

              
                return
            } else {
              toastError("Failed to update profile picture. Please try again.");
              setPreviewImage(null);
            }
          } catch (error) {
            console.error("Error updating profile picture:", error);
            toastError("An error occurred while updating the profile picture.");
            // Reset preview on error
            setPreviewImage(null);
          } finally {
            setButtonText("Save changes");
            setButtonVisibility(false);
            setIsProcessing(false);
          }
        }
    };
    
    // Handler to trigger file input click when image is clicked
    const handleImageClick = () => {
        fileInputRef.current.click();
    };

    // Function to determine which image to display
     const getDisplayImage = () => {
        console.log(profileData,"profileData")
        if (previewImage) return previewImage;
        if (profileData?.profile_image) return profileData.profile_image;
        // return "https://www.shutterstock.com/image-photo/head-shot-portrait-smiling-pretty-600nw-2188811619.jpg";
    };

    return (
        <div className="dashboard">
            <Navbar
                toggleSidebar={toggleSidebar}
                user={{ name: "Guest" }}
                rewardPoint={0}
                handleLogout={() => { }}
            />
            <div id="wrapper" className={isToggled ? "toggled" : ""}>
                <Std_Sidebar isToggled={isToggled} />
                <div id="page-content-wrapper">
                        <div className="container-fluid mt-5">
                            <div className="cover-photo">
                            <img
                               src={getDisplayImage()}
                                className="profile"
                                alt="Profile"
                                // onError={(e) => {
                                //     e.target.src = "https://www.shutterstock.com/image-photo/head-shot-portrait-smiling-pretty-600nw-2188811619.jpg";
                                // }}
                            />
                            </div>
                            <h3 className="profile-name">{profileData?.vendor_name}</h3>
                            <div className="mt-5">
                                <div className="card px-4 py-3 border-0 shadow">
                                <p className="fs-5 fw-semibold">Edit Profile</p>
                                <hr className="my-1" />

                                <div className="row my-4">
                                    <div className="col-3 font-weight-bold text-muted small">
                                    Profile Picture <span style={{ float: "right" }}>:</span>
                                    </div>
                                    <div className="col-8 small fw-semibold">
                                    <div className="img-content position-relative" style={{ cursor: 'pointer' }} onClick={handleImageClick}>
                                        <img
                                        src={getDisplayImage()}
                                        alt="Avatar"
                                        className="image img-fluid"
                                        style={{ width: "25%" }}
                                        // onError={(e) => {
                                        //     e.target.src = "https://www.shutterstock.com/image-photo/head-shot-portrait-smiling-pretty-600nw-2188811619.jpg";
                                        // }}
                                        />
                                        <input
                                        type="file"
                                        id="fileInput"
                                        ref={fileInputRef}
                                        style={{ display: "none" }}
                                        accept="image/jpeg, image/png, image/jpg"
                                        onChange={handleFileChange}
                                        />
                                        <div className="middle">
                                        <div className="text">
                                            <i className="fas fa-edit text-white"></i>
                                        </div>
                                        </div>
                                        {isProcessing && (
                                        <div 
                                            className="position-absolute top-0 start-0 w-25 h-100 d-flex justify-content-center align-items-center"
                                            style={{ 
                                                backgroundColor: "rgba(255, 255, 255, 0.7)",
                                                borderRadius: "4px"
                                            }}
                                        >
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </div>
                                        )}
                                        {errorMessage && (
                                        <div
                                            style={{
                                            color: "red",
                                            fontSize: "14px",
                                            marginTop: "10px",
                                            backgroundColor: "transparent",
                                            }}
                                        >
                                            {errorMessage}
                                        </div>
                                        )}
                                    </div>
                                    </div>
                                </div>

                                <div className="d-flex justify-content-end mt-5">
                                    <a
                                    href="/profile"
                                    className="btn btn-light mx-2 px-4"
                                    style={{ fontSize: "14px" }}
                                    >
                                    <i className="fa-solid fa-arrow-left me-2"></i>
                                    Back to Profile
                                    </a>
                                </div>
                                </div>
                            </div>
                        </div>
                    </div>
            </div>
        </div>
    );
};

export default Edit_Profile;