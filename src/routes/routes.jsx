import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Vendor_Login from "../screens/vendor/vendor_login.jsx";
import Vendor_Register from "../screens/vendor/vendor_register.jsx";
import Vendor_Login_With_Otp from "../screens/vendor/vendor_login_with_otp.jsx";
import Vendor_Otp_Login from "../screens/vendor/vendor_otp.jsx";
// import Std_Sidebar from "../layouts/sidebar.jsx";
import Vendor_Dashboard from "../pages/dashboard/dashboard.jsx";
import Vendor_Category from "../pages/category/category.jsx";
import Add_Category from "../pages/category/add_category.jsx";
import Edit_Category from "../pages/category/edit_category.jsx";
import Vendor_Bookings from "../pages/bookings/bookings.jsx";
import Vendor_Slot from "../pages/slot/slot.jsx";
import ProtectedRoute from "../protected_route.jsx";
import PublicRoute from "../PublicRoute.jsx";
import Vendor_Add_Slot from "../pages/slot/add_slot.jsx";
import Vendor_Edit_Slot from "../pages/slot/edit_slot.jsx";
import Vendor_Slot_Category from "../pages/slot/slot_category.jsx";


import Vendor_Mou_Register from "../screens/vendor/vendor_mou_register.jsx";
import Vendor_Mou_Pdf from "../screens/vendor/vendor_mou_pdf.jsx";
import Dashboard_Vendor from "../pages/dashboard/dashboard_vendor.jsx";
// 
// import Vendor_Profile from "../pages/profile/profile.jsx";
import Vendor_Profile from "../pages/profile/new_profile.jsx";
import Vendor_Edit_Profile from "../pages/profile/edit_profile.jsx";
import Notification_Detail from "../pages/notification_detail.jsx";
import Terms_Condition from "../screens/terms_condition.jsx/terms_condition.jsx";
import Login_Customer_Support from "../screens/customer_support/customer_support.jsx";
import ViewBranches from "../pages/branches/edit_branches.jsx";
import Branches from "../pages/branches/branches.jsx";
import AddBranches from "../pages/branches/add_branches.jsx";

function AppRoutes() {
  return (
    <Router>
      <Routes>
   
      
   
     

        {/* Public routes */}
       
        <Route path="*" element={<Navigate to="/" replace />} />
    

        <Route 
          path="/" 
          element={
            <PublicRoute>
              <Vendor_Login />
            </PublicRoute>
          } 
        />
        <Route 
          path="/vendor/login" 
          element={
            <PublicRoute>
              <Vendor_Login />
            </PublicRoute>
          } 
        />
        <Route path="/vendor/register" element={<PublicRoute><Vendor_Register /></PublicRoute>} />
        <Route path="/vendor/login-with-otp" element={<PublicRoute><Vendor_Login_With_Otp /></PublicRoute>} />
        <Route path="/vendor/otp" element={<PublicRoute><Vendor_Otp_Login /></PublicRoute>} />

        {/* Fallback route */}
        {/* <Route element={<ProtectedRoute />}> */}
          <Route path="/vendor/dashboard" element={<Vendor_Dashboard />} />
          <Route path="/vendor/category" element={<Vendor_Category />} />
          <Route path="/vendor/category/add" element={<Add_Category />} />
          <Route path="/vendor/category/edit" element={<Edit_Category />} />
          <Route path="/vendor/bookings" element={<Vendor_Bookings />} />
          <Route path="/vendor/slot" element={<Vendor_Slot />} />
          <Route path="/vendor/slot/add" element={<Vendor_Add_Slot />} />
          <Route path="/vendor/slot/edit" element={<Vendor_Edit_Slot />} />
          <Route path="/vendor/slot/timing" element={<Vendor_Slot />} />
          <Route path="/vendor/slot/category" element={<Vendor_Slot_Category />} />
          {/* Profile */}
          <Route path="/vendor/profile" element={<Vendor_Profile />} />
          <Route path="/vendor/profile/edit" element={<Vendor_Edit_Profile />} />
          <Route path="/notification-detail" element={<Notification_Detail />} />
          <Route path="/terms-condition" element={<Terms_Condition />} />
          <Route path="/customer-support" element={<Login_Customer_Support />} />


          <Route path="/login_mou_register" element={<Vendor_Mou_Register />} />
          <Route path="/login_mou_pdf" element={<Vendor_Mou_Pdf />} />
          <Route path="/dashboard" element={<Dashboard_Vendor />} />
          <Route path="/branches/view" element={<ViewBranches />} />
          <Route path="/branches/add" element={<AddBranches />} />
          <Route path="/branches" element={<Branches />} />
        {/* </Route> */}
     
       
      </Routes> 
    </Router>
  );
}


export default AppRoutes;
