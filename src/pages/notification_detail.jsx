import React, { useEffect, useState, useRef } from "react";
import Navbar from "../layouts/navbar.jsx";
import Sidebar from "../layouts/sidebar.jsx";
import "../styles/dashboard.css";
import { useAuth } from "../hooks/authController";
import { useDispatch, useSelector } from "react-redux";
import { vendor_mark_as_read, vendor_mark_single_as_read, vendor_notification_list } from "../redux/slice/vendorSlice";
import { toastError, toastSuccess } from "../utils/vendor_validation_schema/toasters.js";
import { FaSpinner } from "react-icons/fa";

const Notification_Detail = () => {
  const [isToggled, setIsToggled] = React.useState(false);
  const [notificationList, setNotificationList] = useState([]);
  const [markAsRead, setMarkAsRead] = useState(false);
  const { user } = useAuth();
  const { notificationLoading, notifications, notificationError } = useSelector((state) => state.vendor);
  const dispatch = useDispatch();
  const [trigger, setTrigger] = useState(false);
  // Use ref to track if we've already fetched notifications
  const hasFetchedRef = useRef(false);

  const toggleSidebar = () => {
    setIsToggled((prev) => !prev);
  };

  // Reset ref when trigger changes to allow refetch
  useEffect(() => {
    hasFetchedRef.current = false;
  }, [trigger]);

  useEffect(() => {
  // Prevent multiple API calls
  if (!user || !user.vendor_id || hasFetchedRef.current) return;

  hasFetchedRef.current = true;

  const payload = {
    receiverId: user.vendor_id,
  };

  // Fetch notifications
  dispatch(vendor_notification_list(payload))
    .then((response) => {
      if (vendor_notification_list.fulfilled.match(response)) {
        // Automatically mark as read after fetching
        handleMarkAsRead(user.vendor_id);
      }
    });
}, [user?.vendor_id, dispatch]);


  // useEffect(() => {
  //   // Prevent multiple API calls
  //   if (!user || !user.vendor_id || hasFetchedRef.current) return;
    
  //   // Mark as fetched
  //   hasFetchedRef.current = true;

  //   const payload = {
  //     receiverId: user.vendor_id,
  //   };

  //   dispatch(vendor_notification_list(payload));
  // }, [user?.vendor_id, dispatch, trigger]);

  // Reset the ref when user changes
  useEffect(() => {
    if (!user) {
      hasFetchedRef.current = false;
    }
  }, [user]);

  const handleMarkAsRead = async (vendorId) => {
  if (!vendorId) return;
  try {
    const formData = new FormData();
    formData.append("receiverId", vendorId);
    const response = await dispatch(vendor_mark_as_read(formData));

    if (vendor_mark_as_read.fulfilled.match(response)) {
      
      // setTrigger((prev) => !prev); // To refresh list
      
      // toastSuccess("All notifications marked as read");
    } else {
      toastError(response.payload?.message || "Failed to mark as read");
    }
  } catch (error) {
    console.error("Error marking as read:", error);
  }
};


  // const handleMarkAsRead = async () => {
  //   if (!user) return;
  //   try {
  //     console.log("hit")
  //     const formData = new FormData();
  //     formData.append("receiverId", user?.vendor_id);
  //     const response = await dispatch(vendor_mark_as_read(formData));
  //     if (vendor_mark_as_read.fulfilled.match(response)) {
  //       setTrigger((state) => !state);
  //       toastSuccess(response.payload?.message);
  //     } else if (vendor_mark_as_read.rejected.match(response)) {
  //       toastError(response.payload?.message || "Something went wrong");
  //     }
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  useEffect(() => {
    if(!notifications && notifications?.length <= 0) return

    const isRead = notifications?.some((read) => read.isRead === false)
    setMarkAsRead(isRead)
    console.log(isRead)
  }, [notifications])

  const handleSingleRead = async (id) => {
    if (!id) return;
    try {
      const formData = new FormData();
      formData.append("notification_id", id);
      const response = await dispatch(vendor_mark_single_as_read(formData));
      if (vendor_mark_single_as_read.fulfilled.match(response)) {
        setTrigger((state) => !state);
        toastSuccess(response.payload?.message);
      } else if (vendor_mark_single_as_read.rejected.match(response)) {
        toastError(response.payload?.message || "Something went wrong");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="dashboard">
      <Navbar toggleSidebar={toggleSidebar} triggerNotification={trigger} />

      <div id="wrapper" className={isToggled ? "toggled" : ""}>
        <Sidebar isToggled={isToggled} />
        <div id="page-content-wrapper">
          <div className="container-fluid mt-5">
            <div className="d-flex justify-content-between">
              <h5 className=""><span data-translate>Notification </span></h5>
              <span>
                
              </span>
            </div>

            <div className="mt-2">
              <div className="card border border-0 p-3 shadow-sm">
                {notificationLoading ? (
                   <FaSpinner className="animate-spin me-2" size={16} />
                ) : notificationError ? (
                  "No notifications"
                ) : notifications && notifications.length > 0 ? (
                  notifications.map((item, index) => (
                    <div key={index}>
                      <div className="list-group-item d-flex justify-content-between align-items-start">
                        <div>
                          <span className={`badge ${item.type === "Reward" ? "bg-warning text-dark" : "bg-success"}`}>
                            {item.type === "Reward" ? "💰 Reward Redeemed!" : "📢 Notification"}
                          </span>
                          <p className={`${item.isRead ? "text-muted mt-2" : "fw-bold mt-2"}`}>
                            {item.title} 🎉
                          </p>
                          <p className="text-muted">
                            {item.message} 🚀
                          </p>
                          <span
                            // onClick={() => {
                            //   if (item.isRead) return;
                            //   handleSingleRead(item.notification_id);
                            // }}
                            className={`${item.isRead ? "badge rounded-pill text-bg-secondary px-3" : "badge rounded-pill text-bg-primary px-3"}`}
                          
                          >
                            Mark as read
                          </span>
                        </div>
                        <div className="text-muted small text-end">
                          <i className="bi bi-clock"></i>{" "}
                          {new Date(item.createdAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}{" "}
                          at{" "}
                          {new Date(item.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                      {index !== notifications.length - 1 && <hr />}
                    </div>
                  ))
                ) : (
                  <> <FaSpinner className="animate-spin me-2" size={16} /></>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>
        {`.badge.bg-purple {
    background-color: purple;
    color: white;
}`}
      </style>
    </div>
  );
};

export default Notification_Detail;