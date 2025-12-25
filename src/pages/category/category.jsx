import React, { useEffect, useState } from "react";
import Std_Sidebar from "../../layouts/sidebar.jsx";
import Navbar from "../../layouts/navbar.jsx";
import "../../styles/dashboard.css";
import { wellness_detail_list_data } from "../../redux/slice/wellnessSlice.js";
import {
  remove_academy_detail_data,
  vendor_academy_profile_details_data,
} from "../../redux/slice/vendorSlice.js";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { Modal, Button } from "react-bootstrap";
import {
  toastError,
  toastSuccess,
} from "../../utils/vendor_validation_schema/toasters.js";
import { useAuth } from "../../hooks/authController.jsx";
import { FaSpinner } from "react-icons/fa";
import {
  FaEye,
  FaPen,
  FaTrash,
  FaFilter,
  FaSearch,
  FaBars,
} from "react-icons/fa";

const Vendor_Category = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [wellnessDetaildata, setWellnessDetaildata] = useState([]);
  const [isToggled, setIsToggled] = useState(false);
  const [activeTab, setActiveTab] = useState("outdoor");
  const [activeIndex, setActiveIndex] = useState(0);

  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [del_btn_loading, set_del_btn_loading] = useState(false);
  const [del_academic_id, set_del_academic_id] = useState("");
  const [detailedView, setDetailedView] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");
  const toggleSidebar = () => setIsToggled((prev) => !prev);
  const tabStyle = {
    border: "none",
    borderBottom: "2px solid transparent",
    backgroundColor: "transparent",
    color: "#000",
  };
  const [academyName, setAcademyName] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const navigate = useNavigate();

  const activeTabStyle = {
    ...tabStyle,
    borderBottom: "2px solid #170645",
    color: "#170645",
    fontWeight: "700",
  };
  const getDetailedView = async (
    categoryId,
    subCategoryId,
    category_name,
    subcategory_name,
    academy_id
  ) => {
    try {
      const formData = new FormData();
      formData.append("vendor_id", user?.vendor_id);
      formData.append("category_id", categoryId);
      formData.append("subcategory_id", subCategoryId);
      formData.append("academy_id", academy_id);
      const response = await dispatch(
        vendor_academy_profile_details_data(formData)
      );
      if (vendor_academy_profile_details_data.fulfilled.match(response)) {
        console.log("fdsa", response.payload?.data);
        setDetailedView(response.payload.data);
        setCategoryName(category_name);
        setSubCategoryName(subcategory_name);
      }
      return;
    } catch (error) {
      console.log("error", error);
    }
  };

  // get wellness category data
  const getWellnessDetailList = async () => {
    if (!user) return;
    setLoading(true); // Set loading to true when starting API call
    try {
      const formData = new FormData();
      formData.append("vendor_id", user.vendor_id);
      const response = await dispatch(
        wellness_detail_list_data(formData)
      ).unwrap();
      if (response.statusCode === 201) {
        setWellnessDetaildata(response.data);
        setActiveTab(response.data[0].category_name);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error("Error fetching wellness details:", err);
      setError(true);
    } finally {
      setLoading(false); // Set loading to false when API call completes
    }
  };

  useEffect(() => {
    if (!user) return;
    getWellnessDetailList();
  }, [dispatch, user]);

  const set_game_category_id = (id) => {
    set_category_id(id);
    setWellnessDetaildata([]);
  };

  // remove academy details
  const remove_academy = async (id) => {
    set_del_btn_loading(true);
    const payload = {
      academy_id: id,
    };
    const response = await dispatch(remove_academy_detail_data(payload));
    const data = response.payload;
    if (data.statusCode === 201) {
      set_del_btn_loading(false);
      setShowDelete(false);
      toastSuccess(data.message);
      getWellnessDetailList();
    } else {
      set_del_btn_loading(false);
      setShowDelete(false);
      toastError(data.message);
    }
  };

  // Loader component
  const Loader = () => (
    <div className="col-12 text-center py-5">
      <div
        className="spinner-border text-primary"
        role="status"
        style={{ width: "3rem", height: "3rem" }}
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="mt-3">Loading games...</p>
    </div>
  );

  const renderContent = () => {
    if (loading) {
      return <Loader />;
    }

    // Filter data based on active tab
    const filteredData = wellnessDetaildata.filter(
      (item) => item.category_name === activeTab
    );

    if (filteredData.length > 0) {
      return (
        <>
          {filteredData.map((item, index) => (
            <div
              className="col-6 col-sm-4 col-md-4 col-lg-4 col-xl-3"
              key={index}
            >
              <div className="card border-0 h-100">
                <img
                  src={item.subcategory_image}
                  className="card-img-top"
                  alt={item.subcategory_name}
                />
                <div className="card-body bg-light p-2 d-flex flex-column justify-content-between">
                  <p className="text-center fw-bold mb-2 small text-uppercase">
                    {item.subcategory_name}
                  </p>

                  <p className="mb-1 text-center">
                    <span
                      className="fw-semibold small"
                      style={{ color: "#070759" }}
                    >
                      Branch Name:
                    </span>{" "}
                    <span className="fw-semibold text-dark small">
                      {item.branchName}
                    </span>
                  </p>

                  <p
                    className="fw-semibold mb-2 small text-center"
                    style={{ textAlign: "justify" }}
                  >
                    {item.location}{" "}
                    <p className="text-muted text-center mb-1">
                      ({item.branchStatus === 1 ? "Active" : "Update Branch"})
                    </p>
                  </p>

                  <div className="d-flex justify-content-evenly p-2 rounded bg-light mb-0">
                    <Button
                      style={{
                        backgroundColor: " #fff3cd",
                        color: "#856404",
                        border: "1px solid #ffeeba",
                        fontSize: "13px",
                      }}
                      onClick={() =>
                        handleViewShow(
                          item.category_id,
                          item.subcategory_id,
                          item.category_name,
                          item.subcategory_name,
                          item.academy_id
                        )
                      }
                    >
                      <FaEye />
                    </Button>
                    <Button
                      style={{
                        backgroundColor: " #e7f1ff",
                        color: "#004085",
                        border: "1px solid #b8daff",
                        fontSize: "13px",
                      }}
                      onClick={() => {
                        if (item.branchStatus != 1) {
                          setShowInactiveBranch(true);
                          setSelectedCategory(item);
                          return;
                        }
                        navigate("/vendor/category/edit", {
                          state: {
                            category_id: item.category_id,
                            subcategory_id: item.subcategory_id,
                            academy_id: item.academy_id,
                          },
                        });
                      }}
                    >
                      <FaPen />
                    </Button>

                    <Button
                      style={{
                        backgroundColor: "#f8d7da",
                        color: "#721c24",
                        border: "1px solid #f5c6cb",
                        fontSize: "13px",
                      }}
                      onClick={() => {
                        setAcademyName(item.subcategory_name);
                        handleDeleteShow(),
                          handle_delete_academic_id(item.academy_id);
                      }}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </>
      );
    } else {
      // return (
      //     <div className="col-12 text-center">
      //         <img src="/images/no_data_found.gif" alt="No Data Found" className="img-fluid" style={{ maxWidth: "300px" }} />
      //     </div>
      // );
    }
  };
  // Content to display based on data and loading state
  const [showView, setShowView] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showInactiveBranch, setShowInactiveBranch] = useState(false);
  const handleViewShow = (
    categoryid,
    subcategoryid,
    category_name,
    subcategory_name,
    academy_id
  ) => {
    setShowView(true);
    getDetailedView(
      categoryid,
      subcategoryid,
      category_name,
      subcategory_name,
      academy_id
    );
  };
  const handleViewClose = () => setShowView(false);

  const handleDeleteShow = () => setShowDelete(true);
  const handleDeleteClose = () => setShowDelete(false);
  const handleInactiveClose = () => setShowInactiveBranch(false);

  const handle_delete_academic_id = (academy_id) => {
    set_del_academic_id(academy_id);
  };

  return (
    <>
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
              <div className="d-flex justify-content-between w-100 mt-4">
                <p className="fw-semibold fs-5">Categories</p>
                <div className="text-center">
                  <Link
                    to="/vendor/category/add"
                    className="btn px-3 me-2 py-2"
                    style={{
                      background: "#170645",
                      color: "#fff",
                      fontSize: "14px",
                    }}
                  >
                    <i className="fa-solid fa-plus text-white"></i>Add New
                  </Link>
                </div>
              </div>
              <nav>
                <div
                  className="nav nav-tabs"
                  id="nav-tab"
                  role="tablist"
                  style={{ border: "none" }}
                >
                  {wellnessDetaildata.length > 0 &&
                    [
                      ...new Set(
                        wellnessDetaildata.map((item) => item.category_name)
                      ),
                    ].map((category, index) => (
                      <button
                        key={index}
                        className="nav-link"
                        style={
                          activeTab === category ? activeTabStyle : tabStyle
                        }
                        onClick={() => {
                          setActiveTab(category);
                        }}
                      >
                        {category}
                      </button>
                    ))}
                  {loading ? (
                    <div className="text-center py-5">
                      <FaSpinner
                        className="fa-spin"
                        style={{ fontSize: "2rem" }}
                      />
                      <p className="mt-3">Loading Categories...</p>
                    </div>
                  ) : (
                    wellnessDetaildata.length === 0 && (
                      <div className="col-12 text-center">
                        <img
                          src="/images/no_data_found.gif"
                          alt="No Data Found"
                          className="img-fluid"
                          style={{ maxWidth: "300px" }}
                        />
                        <div className="text-center">
                          <div className="text-center">
                            <a
                              href="/vendor/category/add"
                              className="btn px-3 me-2 py-2"
                              style={{
                                background: "#170645",
                                color: "#fff",
                                fontSize: "14px",
                              }}
                            >
                              <i className="fa-solid fa-plus text-white"></i>{" "}
                              Create New Category
                            </a>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </nav>
              <div className="tab-content py-2 rounded-bottom">
                {activeTab.includes("OUTDOOR") && (
                  <div className="row g-3 justify-content-start">
                    {renderContent()}
                  </div>
                )}

                {activeTab.includes("INDOOR") && (
                  <div className="row g-3 justify-content-start">
                    {renderContent()}
                  </div>
                )}

                {activeTab.includes("MARTIAL") && (
                  <div className="row g-3 justify-content-start">
                    {renderContent()}
                  </div>
                )}

                {activeTab.includes("MUSIC") && (
                  <div className="row g-3 justify-content-start">
                    {renderContent()}
                  </div>
                )}

                {activeTab.includes("DANCE") && (
                  <div className="row g-3 justify-content-start">
                    {renderContent()}
                  </div>
                )}

                {activeTab.includes("OTHERS") && (
                  <div className="row g-3 justify-content-start">
                    {renderContent()}
                  </div>
                )}

                {/* {activeTab === "martial" && (
                                    <div className="row g-3 justify-content-start">
                                        {renderContent()}
                                    </div>
                                )}

                                {activeTab === "music" && (
                                    <div className="row g-3 justify-content-start">
                                        {renderContent()}
                                    </div>
                                )}

                                {activeTab === "dance" && (
                                    <div className="row g-3 justify-content-start">
                                        {renderContent()}
                                    </div>
                                )}

                                {activeTab === "others" && (
                                    <div className="row g-3 justify-content-start">
                                        {renderContent()}
                                    </div>
                                )} */}
              </div>
            </div>
          </div>
        </div>
        {/* View Modal */}
        <Modal show={showView} onHide={handleViewClose} size="xl" centered>
          <Modal.Body
            className="p-4"
            style={{ backgroundColor: "#f2f0fd", borderRadius: "10px" }}
          >
            {/* <h5 className="mb-4 fw-bold">{subCategoryName} Detail</h5> */}
            <h5 className="mb-4 fw-bold">
              {subCategoryName
                ? subCategoryName.charAt(0).toUpperCase() +
                  subCategoryName.slice(1)
                : ""}{" "}
              Detail
            </h5>
            {detailedView && (
              <div className="row">
                <div className="col-xl-5 col-lg-6 col-md-12 d-flex flex-column gap-2">
                  <img
                    src={detailedView.academy_sub_images[activeIndex]}
                    alt="Main"
                    className="img-fluid rounded"
                    style={{ width: "100%", height: "250px" }}
                  />
                  <div className="g-2 row">
                    {detailedView.academy_sub_images.map((imgSrc, index) => (
                      <img
                        onClick={() => setActiveIndex(index)}
                        src={imgSrc}
                        alt="Small1"
                        className="img-fluid rounded-3 col-4"
                        style={{ height: "90px", width: "123px" }}
                      />
                    ))}
                  </div>
                </div>

                <div className="col-xl-7 col-lg-6 col-md-12 mt-3 mt-md-4">
                  <div className="row mb-4">
                    <div className="col-4">
                      <p
                        className="fw-semibold mb-2 text-capitalize"
                        style={{ color: "#170645" }}
                      >
                        Main Category
                      </p>
                      <small className="text-muted text-capitalize">
                        {categoryName}
                      </small>
                    </div>
                    <div className="col-8">
                      <p
                        className="fw-semibold mb-2 text-capitalize"
                        style={{ color: "#170645" }}
                      >
                        Sub Category
                      </p>
                      <small className="text-muted text-capitalize">
                        {subCategoryName}
                      </small>
                    </div>
                  </div>
                  <div className="row mb-2">
                    <div className="col-4 mb-3">
                      <p
                        className="fw-semibold mb-2 text-capitalize"
                        style={{ color: "#170645" }}
                      >
                        Branch
                      </p>
                      <small className="text-muted text-capitalize">
                        {" "}
                        {detailedView.branch_name}
                      </small>
                    </div>
                    <div className="mb-3 col-8">
                      <p
                        className="fw-semibold mb-2 text-capitalize"
                        style={{ color: "#170645" }}
                      >
                        Description
                      </p>
                      <small className="text-muted text-capitalize">
                        {" "}
                        {detailedView.description}
                      </small>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p
                      className="fw-semibold mb-2 text-capitalize"
                      style={{ color: "#170645" }}
                    >
                      Amenities
                    </p>
                    <small className="text-muted text-capitalize">
                      {detailedView.amenities.join(", ")}
                    </small>
                  </div>
                  <div className="mb-4">
                    <p
                      className="fw-semibold mb-2 text-capitalize"
                      style={{ color: "#170645" }}
                    >
                      Address
                    </p>
                    <small className="text-muted text-capitalize">
                      {detailedView.address}
                    </small>
                  </div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <Button
                      type="button"
                      onClick={handleViewClose}
                      style={{
                        padding: "10px 0",
                        width: "120px",
                        backgroundColor: "#06103B",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "14px",
                        fontWeight: "500",
                        cursor: "pointer",
                      }}
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Modal.Body>
        </Modal>

        {/* Delete Modal */}
        <Modal show={showDelete} onHide={handleDeleteClose} centered>
          <Modal.Body className="p-4 text-center">
            <p className="fw-semibold mb-3">Are you sure you want to delete?</p>
            <p className="text-dark fw-bold mb-4">"{academyName || "Gym"}"</p>
            <div className="w-100 d-flex justify-content-center mb-4">
              <div
                class="alert alert-danger alert-dismissible fade show m-0 text-center p-2 w-75"
                role="alert"
              >
                <p className="text-center text-danger mb-0 small">
                  <i
                    class="fas fa-exclamation-triangle text-danger"
                    style={{ backgroundColor: "transparent" }}
                  ></i>{" "}
                  You cannot recover the data after deleting.
                </p>
              </div>
            </div>
            <div
              style={{ display: "flex", gap: "12px", justifyContent: "center" }}
            >
              <Button
                type="submit"
                onClick={() => {
                  remove_academy(del_academic_id); // Optionally close the modal
                }}
                style={{
                  padding: "10px 0",
                  width: "120px",
                  backgroundColor: "#170645", // Bootstrap danger color
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
                disabled={del_btn_loading}
              >
                {del_btn_loading ? "Processing..." : "Delete"}
              </Button>

              <Button
                type="button"
                onClick={handleDeleteClose}
                style={{
                  padding: "10px 0",
                  width: "120px",
                  backgroundColor: "white",
                  color: "#111",
                  border: "1px solid #170645",
                  borderRadius: "4px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
              >
                Close
              </Button>
            </div>
          </Modal.Body>
        </Modal>
      </div>

      {/* Update modal for Inactive branch */}

      <Modal show={showInactiveBranch} onHide={handleInactiveClose} centered>
        <Modal.Body className="p-4 text-center">
          <p className="fw-semibold mb-3">
            The current branch has been deleted, click confirm to update the
            branch
          </p>
          <p className="text-dark fw-bold mb-4">
            "{selectedCategory?.branchName || ""}"
          </p>
          {/* <div className="w-100 d-flex justify-content-center mb-4">
            <div
              class="alert alert-warning alert-dismissible fade show m-0 text-center p-2 w-75"
              role="alert"
            >
              <p className="text-center text-danger mb-0 small">
                <i
                  class="fas fa-exclamation-triangle text-danger"
                  style={{ backgroundColor: "transparent" }}
                ></i>{" "}
                
              </p>
            </div>
          </div> */}
          <div
            style={{ display: "flex", gap: "12px", justifyContent: "center" }}
          >
            <Button
              type="submit"
              onClick={() => {
                navigate("/vendor/category/edit", {
                  state: {
                    category_id: selectedCategory?.category_id,
                    subcategory_id: selectedCategory?.subcategory_id,
                    academy_id: selectedCategory?.academy_id,
                  },
                });
              }}
              style={{
                padding: "10px 0",
                width: "120px",
                backgroundColor: "#170645", // Bootstrap danger color
                color: "white",
                border: "none",
                borderRadius: "4px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              Update
            </Button>

            <Button
              type="button"
              onClick={handleInactiveClose}
              style={{
                padding: "10px 0",
                width: "120px",
                backgroundColor: "white",
                color: "#111",
                border: "1px solid #170645",
                borderRadius: "4px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              Close
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default Vendor_Category;
