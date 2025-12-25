import React, { useEffect, useState } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { wellness_detail_list_data } from "../../redux/slice/wellnessSlice.js";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/authController.jsx";
import { vendor_main_category_data_list } from "../../redux/slice/vendorSlice.js";
import { FaSpinner } from "react-icons/fa";
import { Button } from "react-bootstrap";
import { FaEye } from "react-icons/fa";

const Vendor_Slot_Category = () => {
  const location = useLocation();
  const { subcategory_id, vendor_id } = location.state || {};
  const { user } = useAuth();
  const [category_id, set_category_id] = useState(null);
  const dispatch = useDispatch();
  const [wellnessDetaildata, setWellnessDetaildata] = useState([]);
  const [isToggled, setIsToggled] = useState(false);
  const [activeTab, setActiveTab] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [main_category_list, set_main_category_list] = useState([]);

  const toggleSidebar = () => setIsToggled((prev) => !prev);
  const navigate = useNavigate();

  const tabStyle = {
    border: "none",
    borderBottom: "2px solid transparent",
    backgroundColor: "transparent",
    color: "#000",
  };

  const activeTabStyle = {
    ...tabStyle,
    borderBottom: "2px solid #170645",
    color: "#170645",
    fontWeight: "700",
  };

  // get wellness category data
  const getWellnessDetailList = async () => {
    if (!user) return;

    setLoading(true);
    setError(false); // Reset error state

    try {
      const formData = new FormData();
      formData.append("vendor_id", user.vendor_id);
      const response = await dispatch(
        wellness_detail_list_data(formData)
      ).unwrap();

      if (
        response.statusCode === 201 &&
        response.data &&
        response.data.length > 0
      ) {
        setWellnessDetaildata(response.data);
        setActiveTab(response.data[0].category_name);
      } else {
        setError(true);
        setWellnessDetaildata([]);
      }
    } catch (err) {
      console.error("Error fetching wellness details:", err);
      setError(true);
      setWellnessDetaildata([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getWellnessDetailList();
  }, [dispatch, user]);

  // Fixed renderContent function
  const renderContent = () => {
    // If still loading, show loading message
    if (loading) {
      return (
        <div className="col-12 text-center py-5">
          <FaSpinner className="fa-spin" style={{ fontSize: "2rem" }} />
          <p className="mt-3">Loading...</p>
        </div>
      );
    }

    // If error occurred
    if (error) {
      return (
        <div className="col-12 text-center">
          <p className="text-danger">Error loading data. Please try again.</p>
        </div>
      );
    }

    // Filter data based on active tab
    const filteredData = wellnessDetaildata.filter(
      (item) => item.category_name === activeTab
    );

    // If no filtered data found
    if (filteredData.length === 0) {
      return (
        <div className="col-12 text-center">
          <img
            src="/images/no_data_found.gif"
            alt="No Data Found"
            className="img-fluid"
            style={{ maxWidth: "300px" }}
          />
          <p className="mt-2">No items found for this category.</p>
        </div>
      );
    }

    // Render filtered data
    return filteredData.map((item, index) => (
      <div
        className="col-6 col-sm-4 col-md-3 col-lg-3"
        key={`${item.category_id}-${item.subcategory_id}-${index}`}
        onClick={() =>
          navigate(`/vendor/slot/timing`, {
            state: {
              category_id: item.category_id,
              subcategory_id: item.subcategory_id,
              academy_id: item.academy_id,
              subcategory_name: item.subcategory_name,
              branch_data: item,
            },
          })
        }
      >
        <div className="card border-0 h-100" style={{ cursor: "pointer" }}>
          <img
            src={item.subcategory_image}
            className="card-img-top"
            alt={item.subcategory_name}
            onError={(e) => {
              e.target.src = "/images/placeholder.png"; // Fallback image
            }}
          />
          <div className="card-body bg-light p-2 d-flex flex-column justify-content-between">
            {/* Branch Name Section - Added Here */}
            <p className="mb-1 text-center">
              <span
                className="fw-semibold small"
                style={{ color: "#070759" }}
              >
                Branch Name:
              </span>{" "}
              <span className="fw-semibold text-dark small">
                {item.branchName || item.branch_name || "N/A"}
              </span>
            </p>

            <p className="text-center fw-bold mb-2 small text-uppercase">
              {item.subcategory_name}
            </p>
            <p
              className="fw-semibold mb-1 text-center small"
              style={{ textAlign: "justify" }}
            >
              {item.location}
            </p>
            <p className="text-muted fw-semibold text-center small">
              ({item.branchStatus === 1 ? "Active" : "Update Branch"})
            </p>
            <div className="text-center">
              <Button
                style={{
                  backgroundColor: " #fff3cd",
                  color: "#856404",
                  border: "1px solid #ffeeba",
                  fontSize: "13px",
                }}
              >
                <FaEye />
              </Button>
            </div>
          </div>
        </div>
      </div>
    ));
  };

  // Get unique categories for tabs
  const getUniqueCategories = () => {
    if (!wellnessDetaildata || wellnessDetaildata.length === 0) return [];
    return [...new Set(wellnessDetaildata.map((item) => item.category_name))];
  };

  return (
    <div className="dashboard">
      <Navbar
        toggleSidebar={toggleSidebar}
        user={{ name: "Guest" }}
        rewardPoint={0}
        handleLogout={() => {}}
      />
      <div id="wrapper" className={isToggled ? "toggled" : ""}>
        <Std_Sidebar isToggled={isToggled} />
        <div id="page-content-wrapper">
          <div className="container-fluid mt-5">
            {/* Show loading spinner while initial data is loading */}
            {loading ? (
              <div className="text-center py-5">
                <FaSpinner className="fa-spin" style={{ fontSize: "2rem" }} />
                <p className="mt-3">Loading categories...</p>
              </div>
            ) : wellnessDetaildata.length === 0 ? (
              // Show no data message when no categories exist
              <div className="col-12 text-center">
                <img
                  src="/images/no_data_found.gif"
                  alt="No Data Found"
                  className="img-fluid"
                  style={{ maxWidth: "300px" }}
                />
                <div className="text-center mt-3">
                  <a
                    href="/vendor/category/add"
                    className="btn px-3 me-2 py-2"
                    style={{
                      background: "#170645",
                      color: "#fff",
                      fontSize: "14px",
                    }}
                  >
                    <i className="fa-solid fa-plus text-white"></i> Create New
                    Category
                  </a>
                </div>
              </div>
            ) : (
              // Show tabs and content when data exists
              <>
                <nav>
                  <div
                    className="nav nav-tabs"
                    id="nav-tab"
                    role="tablist"
                    style={{ border: "none" }}
                  >
                    {getUniqueCategories().map((category, index) => (
                      <button
                        key={`tab-${category}-${index}`}
                        className="nav-link"
                        style={
                          activeTab === category ? activeTabStyle : tabStyle
                        }
                        onClick={() => setActiveTab(category)}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </nav>

                <div className="tab-content py-2 rounded-bottom">
                  <div className="row g-3 justify-content-start">
                    {renderContent()}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Vendor_Slot_Category;