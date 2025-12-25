import { createContext, useContext, useEffect, useState, useRef } from "react";
import { login_vendor_details, renew_session } from "../redux/slice/vendorSlice";
import { useDispatch } from "react-redux";
import { toastError, toastSuccess } from "../utils/vendor_validation_schema/toasters";
import { logoutapi } from "../api_services/apiConfig";
import { sweetError, sweetLoading, sweetSuccess } from "../utils/vendor_validation_schema/sweetAlert";
import Swal from "sweetalert2";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  // Prevent multiple calls on automatic mount
  const isInitializingRef = useRef(false);

  // Function to check for existing session and fetch user details
  const fetchUser = async (force = false) => {
    // Skip if already running and not forced
    if (!force && isInitializingRef.current) return;

    // Mark as initializing only for automatic load
    if (!force) isInitializingRef.current = true;

    try {
      const response = await dispatch(renew_session());

      if (response?.payload?.data?.userDetails) {
        setUser(response.payload.data.userDetails);
        localStorage.setItem(
          "userName",
          response.payload.data.userDetails?.vendor_name || ""
        );
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error renewing session:", error);
      setUser(null);
    } finally {
      setLoading(false);
      if (!force) isInitializingRef.current = false;
    }
  };

  // ✅ Only run automatically once after page reload
  useEffect(() => {
    fetchUser();
  }, []);

  // Login function
  const login = async (loginData) => {
    try {
      setUser(null);

      const response = await dispatch(login_vendor_details(loginData));

      if (response.payload) {
        if (response.payload.statusCode === 201) {
          return {
            statusCode: 201,
            message: "Vendor Login successful",
            userDetails: response.payload?.userDetails
          };
        } else if (response.payload.message === "User is not confirmed.") {
          Swal.close();
          sweetError("User is not confirmed.");
          return { statusCode: 401, message: "User is not confirmed." };
        } else if (response.payload.message === "Invalid credentials - Incorrect password") {
          return { statusCode: 401, message: "Invalid credentials - Incorrect password" };
        } else {
          return {
            statusCode: response.payload.statusCode || 400,
            message: response.payload.message || "Login failed"
          };
        }
      } else {
        return { statusCode: 500, message: "Login failed - No response from server" };
      }
    } catch (error) {
      console.error("Login error:", error);
      return { statusCode: 500, message: error.message || "An unexpected error occurred" };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      sweetLoading("Loggging Out...")
      await logoutapi();
      Swal.close()
      sweetSuccess("Logout Successful", "Vendor logged out successfully")
      setTimeout(() => {
        setUser(null)
        window.location.href = "/login";
        setIsClicked(false);
      }, 2000);
    } catch (error) {
      console.error("Logout failed:", error);
      toastError(error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
        setUser,
        fetchUser // ✅ exposed so you can call fetchUser(true) anywhere
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
