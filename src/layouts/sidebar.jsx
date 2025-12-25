import { React, useEffect, useState } from "react";
import "../styles/dashboard.css";
import { useDispatch } from "react-redux";
import { vendor_shop_open_close_api } from "../redux/slice/vendorSlice";
import { useAuth } from "../hooks/authController";
import { Button, Modal, Form } from "react-bootstrap";
import Dashboard from "../assets/images/icons/dashboard.png";
import Branch from "../assets/images/icons/branch.png";
import Category from "../assets/images/icons/category.png";
import slots from "../assets/images/icons/slots.png";
import booking from "../assets/images/icons/booking.png";
import { Link, useLocation } from "react-router-dom";

const Std_Sidebar = ({ isToggled }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const [isLoading, setIsLoading] = useState(false);
  const [shopStatus, setShopStatus] = useState(() =>
    localStorage.getItem("vendorstatus") === "true" ? true : false || false
  );
  const { user, fetchUser } = useAuth();
  const [welcomeModal, setwelcomeModal] = useState(false);
  const handleClose = () => setwelcomeModal(false);
  const dispatch = useDispatch();

  // Initialize shop status from user data
  useEffect(() => {
    if (user) {
      const status = Boolean(user?.shop_time);
      setShopStatus(status);
      localStorage.setItem("vendorstatus", status);
      setwelcomeModal(status);
    }
  }, [user]);

  const [showInactiveModal, setShowInactiveModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [inactiveOption, setInactiveOption] = useState("8h");
  const [customDates, setCustomDates] = useState({ start: "", end: "" });

  const updateShopStatus = (newStatus) => {
    setIsLoading(true);
    const payload = {
      vendor_id: user?.vendor_id,
      shop_time: newStatus ? 1 : 0,
    };

    dispatch(vendor_shop_open_close_api(payload))
      .then((response) => {
        if (response.payload?.statusCode === 201) {
          setShopStatus(newStatus);
          localStorage.setItem("vendorstatus", newStatus);
          fetchUser(true);
        } else {
          console.error("Failed to update shop status:", response);
        }
      })
      .catch((error) => {
        console.error("Error updating shop status:", error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleStatusClick = () => {
    if (shopStatus) {
      // if active → deactivate → open modal
      setShowInactiveModal(true);
    } else {
      // if inactive → activate directly
      updateShopStatus(true);
    }
  };

  const handleInactiveSubmit = () => {
    setShowInactiveModal(false);
    setShowRescheduleModal(true);
    setShopStatus(false); // mark inactive
  };

  const handleConfirmReschedule = () => {
    setShowRescheduleModal(false);
    updateShopStatus(false); // confirm inactive
  };

  const handleNavClick = (path) => {
    setTimeout(() => {
      fetchUser(true);
    }, 100);
  };

  const menuItems = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: (
        <img
          src={Dashboard}
          alt="Dashboard"
          className="ms-2"
          style={{ width: 14 }}
        />
      ),
    },
    {
      label: "Branches",
      path: "/branches",
      icon: (
        <img src={Branch} alt="Branch" className="ms-2" style={{ width: 14 }} />
      ),
    },
    {
      label: "Category",
      path: "/vendor/category",
      icon: (
        <img
          src={Category}
          alt="Category"
          className="ms-2"
          style={{ width: 14 }}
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
          className="ms-2"
          style={{ width: 14 }}
        />
      ),
    },
    {
      label: "Slots",
      path: "/vendor/slot/category",
      icon: (
        <img src={booking} alt="Slots" className="ms-2" style={{ width: 14 }} />
      ),
    },
  ];

  return (
    <>
      {/* <Modal show={welcomeModal} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Welcome!</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Your shop is now open for business. You can start receiving bookings.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleClose}>
            Got it!
          </Button>
        </Modal.Footer>
      </Modal> */}

      <div id="sidebar-wrapper" className={isToggled ? "sidebar-open" : ""}>
        {/* 🔘 BUTTON instead of TOGGLE */}
        {/* <div className="py-3 text-center">
          <Button
            variant={shopStatus ? "success" : "danger"}
            disabled={isLoading}
            onClick={handleStatusClick}
          >
            {shopStatus ? "Deactivate Shop" : "Activate Shop"}
          </Button>
        </div> */}

        {/* Inactive Status Modal */}
        <Modal
          show={showInactiveModal}
          onHide={() => setShowInactiveModal(false)}
          centered
        >
          <Modal.Body className="text-center p-4">
            <h5 className="fw-bold text-navy">Inactive Status ?</h5>
            <p className="small text-muted">
              Lorem ipsum dolor sit amet consectetur. Elementum consectetur
              purus dolor eget orci mus.
            </p>

            <div className="inactive-options">
              <label
                className={`option-box ${
                  inactiveOption === "8h" ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="inactive"
                  value="8h"
                  checked={inactiveOption === "8h"}
                  onChange={() => setInactiveOption("8h")}
                />
                8 Hours
              </label>

              <label
                className={`option-box ${
                  inactiveOption === "1w" ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="inactive"
                  value="1w"
                  checked={inactiveOption === "1w"}
                  onChange={() => setInactiveOption("1w")}
                />
                1 Week
              </label>

              <label
                className={`option-box ${
                  inactiveOption === "always" ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="inactive"
                  value="always"
                  checked={inactiveOption === "always"}
                  onChange={() => setInactiveOption("always")}
                />
                Always
              </label>

              <label
                className={`option-box ${
                  inactiveOption === "custom" ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="inactive"
                  value="custom"
                  checked={inactiveOption === "custom"}
                  onChange={() => setInactiveOption("custom")}
                />
                Custom
              </label>
            </div>

            {inactiveOption === "custom" && (
              <div className="mt-3 d-flex gap-5 justify-content-evenly">
                <div>
                  <strong className="text-uppercase small">start date</strong>

                  <Form.Control
                    type="date"
                    value={customDates.start}
                    onChange={(e) =>
                      setCustomDates({ ...customDates, start: e.target.value })
                    }
                  />
                </div>

                <div>
                  <strong className="text-uppercase small">end date</strong>

                  <Form.Control
                    type="date"
                    className=""
                    value={customDates.end}
                    onChange={(e) =>
                      setCustomDates({ ...customDates, end: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            <Button
              className="w-100 mt-4 btn-custom"
              variant="primary"
              onClick={handleInactiveSubmit}
            >
              Submit
            </Button>
          </Modal.Body>
        </Modal>

        {/* Reschedule Modal */}
        <Modal
          show={showRescheduleModal}
          onHide={() => setShowRescheduleModal(false)}
          centered
        >
          <Modal.Body className="text-center p-4">
            <h5 className="fw-bold text-navy mb-3">Reschedule?</h5>
            <p className="small text-muted">
              Lorem ipsum dolor sit amet consectetur. Elementum consectetur
              purus dolor eget orci mus.
            </p>
            <div className="d-flex gap-4">
              <Button
                className="w-100 mt-4 btn-custom"
                onClick={handleConfirmReschedule}
              >
                Confirm Reschedule
              </Button>
              <Button
                className="w-100 mt-4 btn-custom-cancel"
                onClick={handleConfirmReschedule}
              >
                Cancel Reschedule
              </Button>
            </div>
          </Modal.Body>
        </Modal>

        <ul className="sidebar-nav nav-pills nav-stacked" id="menu">
          {menuItems.map((item, index) => (
            <li key={index} className={isActive(item.path) ? "active" : ""}>
              <a
                href={item.path}
                className="d-flex align-items-center"
                onClick={() => handleNavClick(item.path)}
              >
                {item.icon}
                <span data-translate>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <style>
          {`
            .sidebar-nav .active {
                background-color: rgba(0, 123, 255, 0.1);
                border-radius: 4px;
            }

            .sidebar-nav .active a {
                color: #070759 !important;
                font-weight: bold;
            }
                .inactive-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-box {
  border: 1px solid #070759;
  border-radius: 8px;
  padding: 12px 16px;
  font-weight: 500;
  color: #777;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s ease;
}

.option-box input[type="radio"] {
  appearance: none;
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border: 2px solid #070759;
  border-radius: 50%;
  outline: none;
  cursor: pointer;
  position: relative;
}

.option-box input[type="radio"]:checked::before {
  content: "";
  position: absolute;
  width: 11px;
  height: 11px;
  top: 2px;
  left: 2px;
  background-color: #070759;
  border-radius: 50%;
}

.option-box.active {
  border: 1px solid #070759;
  background-color: #f8f9ff;
  color: #070759;
}

          `}
        </style>
      </div>
    </>
  );
};

export default Std_Sidebar;
