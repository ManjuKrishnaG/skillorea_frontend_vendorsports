import React, { useState, useEffect } from "react";
import "../styles/dashboard.css";
import { useAuth } from "../hooks/authController";
import { logout_vendor } from "../redux/slice/vendorSlice";
import { useDispatch } from "react-redux";
import Dashboard from "../assets/images/icons/dashboard.png";
import Branch from "../assets/images/icons/branch.png";
import Category from "../assets/images/icons/category.png";
import slots from "../assets/images/icons/slots.png";
import booking from "../assets/images/icons/booking.png";
import { Link, useLocation } from "react-router-dom";
// Import Modal from bootstrap if available
import { Modal } from "bootstrap";
import { vendor_shop_open_close_api } from "../redux/slice/vendorSlice";
import Bell_Icon from "../assets/images/icons/alarm-bell.png";

import {
  vendor_get_profile_data,
  vendor_notification_list,
} from "../redux/slice/vendorSlice";
import Swal from "sweetalert2";
import { sweetSuccess } from "../utils/vendor_validation_schema/sweetAlert";

const Navbar = ({ toggleSidebar, rewardPoint, triggerNotification }) => {
  const { user, logout } = useAuth();
  const dispatch = useDispatch();
  const location = useLocation();
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  // State management
  const [profileData, setProfileData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [show, setShow] = useState(false);
  const [shopStatus, setShopStatus] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasHandledModal, setHasHandledModal] = useState(false);
  const [notificationList, setNotificationList] = useState([]);
  const [isClicked, setIsClicked] = useState(false);
  const [logoutModalInstance, setLogoutModalInstance] = useState(null);
  const [showProfileImage, setShowProfileImage] = useState(false);
  // Initialize the modal when component mounts
  useEffect(() => {
    const modalElement = document.getElementById("logoutModal");
    if (modalElement) {
      try {
        const modalInstance = new Modal(modalElement);
        setLogoutModalInstance(modalInstance);
      } catch (error) {
        console.error("Error initializing modal:", error);
      }
    }
  }, []);

  // Fetch profile data
  const fetch_profile_data = async () => {
    if (!user?.vendor_id) return;

    setLoading(true);
    setError(null);

    try {
      const payload = {
        vendor_id: user.vendor_id,
      };

      const response = await dispatch(vendor_get_profile_data(payload));

      if (response?.payload?.statusCode === 201) {
        setProfileData(response.payload.data || {});
      } else {
        setError("Failed to fetch profile data");
      }
    } catch (err) {
      console.error("Error fetching profile data:", err);
      setError("Failed to fetch profile data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch notifications
  const handleNotification = async () => {
    if (!user?.vendor_id) return;

    try {
      const payload = {
        receiverId: user.vendor_id,
      };
      const response = await dispatch(
        vendor_notification_list(payload)
      ).unwrap();
      setNotificationList(response?.data || []);
      setUnreadNotifications(response?.unreadCount || 0);
    } catch (error) {
      console.error("Notification fetch failed:", error);
      setNotificationList([]); // Set empty array on error
    }
  };

  // Effects
  useEffect(() => {
    if (user?.vendor_id) {
      fetch_profile_data();
    }
  }, [user?.vendor_id]);

  useEffect(() => {
    if (user?.vendor_id) {
      handleNotification();
    }
  }, [user?.vendor_id, triggerNotification]);

  useEffect(() => {
    if (profileData?.profile_image) {
      setShowProfileImage(true);
    }
  }, [profileData]);

  // Handle shop status change
  const handleYesClick = async () => {
    if (!user?.vendor_id) return;

    setIsLoading(true);
    setIsClicked(true);

    try {
      const payload = {
        vendor_id: user.vendor_id,
        shop_time: 0,
      };

      const response = await dispatch(vendor_shop_open_close_api(payload));

      if (response?.payload?.statusCode === 201) {
        setShopStatus(response.payload.data?.shop_time ?? true);
        setShow(false);
        setHasHandledModal(true);
        await logout();
      } else {
        console.error("Failed to update shop status:", response);
      }
    } catch (error) {
      console.error("Error updating shop status:", error);
    } finally {
      setIsLoading(false);
      setIsClicked(false);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    if (isClicked) return; // Prevent double clicks

    try {
      setIsClicked(true);
      await logout();

      // Hide modal after logout
      if (logoutModalInstance) {
        logoutModalInstance.hide();
      }
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      setIsClicked(false);
    }
  };

  // Show logout modal
  const showLogoutModal = () => {
    if (logoutModalInstance) {
      logoutModalInstance.show();
    }
  };

  // Define menu items
  const menuItems = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: (
        <img
          src={Dashboard}
          alt="Dashboard"
          style={{ width: 16 }}
          className="me-2"
        />
      ),
    },
    {
      label: "Branch",
      path: "/branches",
      icon: (
        <img src={Branch} alt="Branch" style={{ width: 16 }} className="me-2" />
      ),
    },
    {
      label: "Category",
      path: "/vendor/category",
      icon: (
        <img
          src={Category}
          alt="Category"
          style={{ width: 16 }}
          className="me-2"
        />
      ),
    },
    {
      label: "Bookings",
      path: "/vendor/bookings",
      icon: (
        <img
          src={slots}
          alt="Bookings"
          style={{ width: 16 }}
          className="me-2"
        />
      ),
    },
    {
      label: "Slots",
      path: "/vendor/slot/category",
      icon: (
        <img src={booking} alt="Slots" style={{ width: 16 }} className="me-2" />
      ),
    },
  ];

  // Safe notification rendering
  const renderNotifications = () => {
    if (!Array.isArray(notificationList) || notificationList.length === 0) {
      return (
        <div className="activity">
          <div>
            <p className="mb-0 small text-muted">No notifications found</p>
          </div>
        </div>
      );
    }

    return notificationList
      .slice(0, 2)
      .map((item, index) => {
        if (!item) return null;

        return (
          <div
            className="activity"
            key={`notification-${index}-${item.id || index}`}
          >
            <img
              src={
                item.type === "Reward"
                  ? "https://t3.ftcdn.net/jpg/06/53/00/84/360_F_653008408_QbpRQ4XMfECfM1tdiu0GT9BaEdURfQwR.jpg"
                  : "https://t3.ftcdn.net/jpg/07/29/93/00/360_F_729930053_IJD90HX9BLTipEtYCp5MRbqWRMvcfGHF.jpg"
              }
              alt="Notification"
              className="img-fluid"
              onError={(e) => {
                e.target.src =
                  "https://cdn-icons-png.flaticon.com/512/5610/5610944.png";
              }}
            />
            <div>
              <p className="mb-0 small">
                <span data-translate>{item.title || "Notification"}</span> 💰
              </p>
            </div>
            <span className={item.isRead ? "success" : "failed"}>
              <span data-translate>{item.isRead ? "Read" : "New"}</span>
            </span>
          </div>
        );
      })
      .filter(Boolean); // Remove null entries
  };

  const renderMobileNotifications = () => {
    if (!Array.isArray(notificationList) || notificationList.length === 0) {
      return <p className="small text-center text-muted">No notifications</p>;
    }

    return notificationList
      .map((item, index) => {
        if (!item) return null;

        return (
          <div
            className="activity"
            key={`mobile-notification-${index}-${item.id || index}`}
          >
            <img
              src="https://cdn-icons-png.flaticon.com/512/5610/5610944.png"
              alt="Notification"
              onError={(e) => {
                e.target.src =
                  "https://cdn-icons-png.flaticon.com/512/5610/5610944.png";
              }}
            />
            <div>
              <p className="mb-0 small">
                <span data-translate>{item.title || "Notification"}</span> 💬
              </p>
              <span
                className="d-inline-block text-truncate small"
                style={{ maxWidth: "150px" }}
              >
                {item.message || ""}
              </span>
            </div>
            <span className={item.isRead ? "success" : "failed"}>
              {item.isRead ? "Read" : "New"}
            </span>
          </div>
        );
      })
      .filter(Boolean);
  };

  // Safe profile image URL
  // const getProfileImageUrl = () => {
  //   return (
  //     profileData?.profile_image ||
  //     localStorage.getItem("profile_pic_url") ||
  //     "https://www.shutterstock.com/image-photo/head-shot-portrait-smiling-pretty-600nw-2188811619.jpg"
  //   );
  // };

  const getProfileImageUrl = () => {
    return (
      profileData?.profile_image || localStorage.getItem("profile_pic_url")
    );
    // Remove the default fallback image
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg p-0 bg-white">
        <div className="container-fluid p-0">
          {/* Sidebar Toggle Button (Tablet & Mobile Only) */}
          {/* <button onClick={toggleSidebar} className="btn btn-outline-primary me-3 d-md-none">
            <i className="fa-solid fa-bars"></i>
          </button> */}

          <div className="navbar-header fixed-brand img-bg d-flex justify-content-between align-items-center">
            <a className="navbar-brand px-3" href="#">
              <img
                src="/images/logo/new_logo_white.svg"
                alt="Dashboard Logo"
                width="180"
              />
            </a>
            <div className="d-block d-lg-none d-flex align-items-center">
              {/* Mobile Notifications */}
              <div className="dropdown">
                <button
                  className="d-flex align-items-center dropdown-css"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <img
                    src={Bell_Icon}
                    alt="Notifications"
                    className="img-fluid"
                    style={{ width: "35px", cursor: "pointer" }}
                  />
                </button>

                <ul className="dropdown-menu border-0 px-2 shadow">
                  <div className="activity-container">
                    {renderMobileNotifications()}
                  </div>

                  <p className="show-all text-center">
                    <a
                      href="/notification-detail"
                      className="fw-semibold w-100 small"
                    >
                      <span data-translate>View All</span>
                    </a>
                  </p>
                </ul>
              </div>

              {/* Mobile Profile */}
              <div className="dropdown">
                <button
                  className="d-flex align-items-center dropdown-css"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  {showProfileImage ? (
                    <img
                      src={getProfileImageUrl()}
                      alt="Profile"
                      className="img-fluid profile-logo me-2"
                      // onError={(e) => {
                      //   e.target.src =
                      //     "https://www.shutterstock.com/image-photo/head-shot-portrait-smiling-pretty-600nw-2188811619.jpg";
                      // }}
                    />
                  ) : (
                    <div
                      className="profile-placeholder"
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        backgroundColor: "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {/* Empty - shows nothing */}
                    </div>
                  )}
                </button>
                <ul className="dropdown-menu border-0 px-2 shadow">
                  <li>
                    <a
                      className="dropdown-item py-2 text-start"
                      href="/vendor/profile"
                    >
                      <span data-translate className="small fw-bold">
                        My Profile
                      </span>
                    </a>
                  </li>
                  <li>
                    <div
                      className="dropdown-item py-2  text-start"
                      onClick={showLogoutModal}
                      style={{ cursor: "pointer" }}
                    >
                      <span
                        data-translate
                        className="small fw-bold"
                        style={{ fontSize: "14px" }}
                      >
                        Logout
                      </span>
                    </div>
                  </li>
                </ul>
              </div>

              <button
                className="btn ms-auto d-block d-lg-none px-3"
                type="button"
                data-bs-toggle="offcanvas"
                data-bs-target="#staticOffcanvas"
                aria-controls="staticOffcanvas"
              >
                <i className="fa-solid fa-bars" style={{ color: "#fff" }}></i>
              </button>
              {/* <button
                onClick={toggleSidebar}
                className="btn btn-outline-primary me-3 d-md-none"
              >
                <i className="fa-solid fa-bars"></i>
              </button> */}
            </div>
          </div>

          {/* <span className="ms-3 fw-semibold small">
            <span data-translate>Hello!</span> {user?.vendor_name || 'Guest'}
            <i className="fa-solid fa-hand ms-1 text-warning fs-5"></i>
          </span> */}

          <div className="collapse navbar-collapse" id="navbarText">
            <ul className="navbar-nav mx-auto mb-2 mb-lg-0"></ul>

            {/* Desktop Notifications */}
            <div className="dropdown">
              <button
                className="d-flex align-items-center dropdown-css"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <div style={{ position: "relative", display: "inline-block" }}>
                  <img
                    src={Bell_Icon}
                    alt="Notifications"
                    className="img-fluid"
                    style={{ width: "35px", cursor: "pointer" }}
                  />
                  <span
                    className={`position-absolute top-0 start-100 translate-middle badge rounded-pill 
        ${unreadNotifications > 0 ? "bg-danger" : "bg-secondary"}
      `}
                    style={{ fontSize: "0.70rem" }}
                  >
                    {unreadNotifications}
                  </span>
                </div>
              </button>

              <ul className="dropdown-menu border-0 px-2 shadow">
                <div className="activity-container">
                  {renderNotifications()}
                </div>

                <p className="show-all text-center">
                  <Link
                    to="/notification-detail"
                    className="fw-semibold w-100 small"
                  >
                    <span data-translate>View All</span>
                  </Link>
                </p>
              </ul>
            </div>

            {/* Desktop Profile */}
            <ul className="navbar-nav me-xl-5 me-lg-1 mb-2 mb-lg-0">
              <span className="navbar-text d-flex align-items-center py-0">
                <div className="dropdown">
                  <button
                    className="d-flex align-items-center dropdown-css"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    {showProfileImage ? (
                      <img
                        src={getProfileImageUrl()}
                        alt="Profile"
                        className="img-fluid profile-logo me-2"
                      />
                    ) : (
                      <div
                        className="profile-placeholder"
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "50%",
                          backgroundColor: "transparent",
                        }}
                      ></div>
                    )}
                  </button>
                  <ul className="dropdown-menu border-0 px-2 shadow">
                    <li>
                      <a
                        className="dropdown-item py-2 text-start"
                        href="/vendor/profile"
                      >
                        <span data-translate className="small fw-bold">
                          My Profile
                        </span>
                      </a>
                    </li>
                    <li>
                      <div
                        className="dropdown-item py-2 text-start"
                        onClick={showLogoutModal}
                        style={{ cursor: "pointer" }}
                      >
                        <span
                          data-translate
                          className="small fw-bold"
                          style={{ fontSize: "14px" }}
                        >
                          Logout
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>
              </span>
            </ul>
          </div>

          {/* Mobile View */}
        </div>
      </nav>

      {/* Offcanvas Sidebar */}
      <div
        className="offcanvas offcanvas-start"
        tabIndex="-1"
        id="staticOffcanvas"
        aria-labelledby="staticOffcanvasLabel"
        style={{ backgroundColor: "" }}
      >
        <div className="offcanvas-header">
          <img
            src="/images/logo/logo.png"
            alt="Logo"
            style={{ width: "150px" }}
          />
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>

        <div className="offcanvas-body d-flex flex-column">
          <div className="checkbox py-3">
            <p className="mb-0 small text-dark fw-semibold me-3">
              Active Status
            </p>
            <input
              type="checkbox"
              id="toggle-2"
              // checked={shopStatus}
              // onChange={handleToggleChange}
              // disabled={isLoading}
            />
            <label htmlFor="toggle-2"></label>
            {/* {isLoading && <span className="ms-2 small">Updating...</span>} */}
          </div>
          {/* Menu Items */}
          {menuItems.map((item, index) => (
            <a
              key={`menu-${index}-${item.path}`}
              href={item.path}
              className={`btn w-100 text-start d-flex align-items-center mb-2 ${
                location.pathname === item.path ? "active" : ""
              }`}
            >
              {item.icon}
              {item.label}
            </a>
          ))}

          {/* Logout Button */}
          <div className="mt-auto pt-3">
            <button
              className="btn btn-danger w-100"
              onClick={showLogoutModal}
              disabled={isClicked}
            >
              <i className="fa-solid fa-sign-out-alt me-2"></i>Logout
            </button>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <div
        className="modal fade"
        id="logoutModal"
        tabIndex="-1"
        aria-labelledby="logoutModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content py-2" style={{ borderRadius: "8px" }}>
            <div className="text-center pt-4 pb-4 px-4 border-0">
              <img
                src="/images/logout_design/logout_modal.png"
                alt=""
                style={{ width: "70px" }}
              />
            </div>
            <div className="modal-body py-2 text-center small">
              <p>
                <span data-translate>You are leaving! Are you sure?</span>
              </p>
              <p className="mb-2">
                <span data-translate>
                  Click "
                  <span style={{ color: "#170645" }} className="fw-semibold">
                    Yes{" "}
                  </span>
                  " to Sign out
                </span>
              </p>
            </div>
            <div className="modal-footer border-0 d-flex justify-content-around">
              <button
                type="button"
                className="px-5"
                data-bs-dismiss="modal"
                style={{
                  padding: "10px 0",
                  backgroundColor: "white",
                  color: "#111",
                  border: "1px solid #d1d5db",
                  borderRadius: "4px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
              >
                <span data-translate>Cancel</span>
              </button>

              <button
                className="btn"
                style={{
                  padding: "10px 0px",
                  backgroundColor: "#06103B",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: isClicked ? "not-allowed" : "pointer",
                  opacity: isClicked ? 0.6 : 1,
                  boxShadow: "0px 8px 10px rgba(0, 0, 0, 0.1)",
                  transition: "all 0.3s ease 0s",
                }}
                onClick={handleLogout}
                disabled={isClicked}
              >
                {isClicked ? (
                  "Logging out..."
                ) : (
                  <span data-translate>Yes, Logout!</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .offcanvas .btn.active {
          border-left: 3px solid #333;
          background-color: #efefef !important;
          color: #333 !important;
          font-size: 14px;
        }
        .offcanvas .btn {
          font-size: 14px;
          color: #333 !important;
        }
  
        .activity-container {
          max-width: 300px !important;
          margin: auto;
        }

        .activity {
          display: flex;
          align-items: center;
          padding: 10px;
          border-bottom: 1px solid #ddd;
          width: 300px !important;   
        }

        .activity img {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          margin-right: 10px;
        }

        .success {
          color: green;
          font-size: 14px;
        }

        .failed {
          color: red;
          font-size: 14px;
        }

        .show-all {
          margin-top: 10px;
        } 

        .show-all a {
          padding: 0px !important;
          color: #170645;   
          text-align: center; 
          text-decoration: none;
        }

        .profile-logo {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          object-fit: cover;
        }
          .checkbox {
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .checkbox input[type=checkbox] {
                display: none;
            }

            .checkbox label {
                position: relative;
                width: 50px;
                height: 20px;
                border-radius: 12.5px;
                background-color: red;
                transition: background-color 0.3s ease-in-out;
                box-shadow: inset 1px 1px 2px rgba(0, 0, 0, 0.4);
                cursor: pointer;
                display: block;
            }

            .checkbox input[type=checkbox]:checked + label {
                background-color: green;
            }

            .checkbox input[type=checkbox]:disabled + label {
                opacity: 0.6;
                cursor: not-allowed;
            }

            .checkbox label::after {
                content: "";
                position: absolute;
                left: 3px;
                top: 2.5px;
                height: 14px;
                width: 14px;
                border-radius: 50%;
                background-color: white;
                transition: all 0.3s ease-in-out;
                box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
            }

            .checkbox input[type=checkbox]:checked + label::after {
                left: 32px;
            }
      `}</style>
    </>
  );
};

export default Navbar;
