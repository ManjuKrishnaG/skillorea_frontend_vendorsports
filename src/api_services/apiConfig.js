import axios from "axios";
import { API_ENDPOINTS } from "./apiService";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const loginApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const isAuthRequest = (url) => {
  return url.includes("/vendor/register") || url.includes("/vendor/login");
};

const handleApiCall = async (method, url, data = null, headers = {}) => {
  try {
   const config = { method, url, headers };
    if (method === "POST" || method === "PUT") {
      config.data = data;
    }
    if (method === "DELETE") {
      config.data = null;
    }



    const apiInstance = isAuthRequest(url) ? loginApi : api;
    const response = await apiInstance(config);
    return response.data;
  } catch (error) {

    const currentPath = window.location.pathname;

    const safePaths = new Set([
      "/",
      "/vendor/login",
      "/vendor/register",
      "/vendor/login-with-otp",
      "/vendor/otp",
      "/login_mou_register",
      "/login_mou_pdf",
    ]);

    const isSafePath = safePaths.has(currentPath);

    if (error.response?.data?.forceLogout && !isSafePath) {
      window.location.href = "/login";
    }

    if (error.response?.status === 401) {
      if (error.response.data.message === "Invalid credentials - Incorrect password") {
        return { status: "error", message: "Invalid credentials - Incorrect password" };
      }
      return { status: "error", message: error.response.data.error || error.response.data.message };
    }

    throw error;
  }
};


export const register_vendor = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_REGISTER;
  return await handleApiCall(method, url, data);
};

export const register_vendor_mou = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_REGISTER_MOU;
  return await handleApiCall(method, url, data);
};

export const vendor_mou_pdf = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_MOU_PDF;
  return await handleApiCall(method, url, data);
};

export const login_vendor = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_LOGIN;
  return await handleApiCall(method, url, data);
};

export const vendornew_password = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_NEW_PASSWORD;
  return await handleApiCall(method, url, data);
};

export const vendor_renew = async () => {
  const { method, url } = API_ENDPOINTS.VENDOR_RENEW_SESSION;
  return await handleApiCall(method, url);
};

export const state_list = async (state_data) => {
  const { method, url } = API_ENDPOINTS.STATE_LIST;
  return await handleApiCall(method, url, state_data);
};

export const wellness_detail_list = async (data) => {
  const { method, url } = API_ENDPOINTS.WELLNESS_DETAIL_LIST;
   return await handleApiCall(method, url, data);
};

export const logoutapi = async () => {
  const { method, url } = API_ENDPOINTS.VENDOR_LOGOUT;
  return await handleApiCall(method, url, null);
};

export const city_list = async (city_data) => {
  const { method, url } = API_ENDPOINTS.CITY_LIST;
  return await handleApiCall(method, url, city_data);
};

export const locality_list = async (locality_data) => {
  const { method, url } = API_ENDPOINTS.LOCALITY_LIST;
  return await handleApiCall(method, url, locality_data);
};

export const booking_list = async (data) => {
  const { method, url } = API_ENDPOINTS.BOOKING_LIST;
  return await handleApiCall(method, url, data);
};

export const verify_vendor_confirmation = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_CONFIRMATION;
  // Make the API call
  return await handleApiCall(method, url, data);
};

export const update_mobile = async (data) => {
  const { method, url } = API_ENDPOINTS.EDIT_MOBILE;
  // Make the API call
  return await handleApiCall(method, url, data);
};

export const resend_email_otp = async (data) => {
  const { method, url } = API_ENDPOINTS.RESEND_CONFIRMATION;
  // Make the API call
  return await handleApiCall(method, url, data);
};

export const vendor_login_with_otp = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_LOGIN_WITH_OTP;
  // Make the API call
  return await handleApiCall(method, url, data);
};

export const vendor_verify_login_otp = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_LOGIN_VERIFY_WITH_OTP;
  // Make the API call
  return await handleApiCall(method, url, data);
};


export const vendor_shop_open_close = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_SHOP_OPEN_CLOSE;
  // Make the API call
  return await handleApiCall(method, url,data);
};

export const vendor_main_category_list = async () => {
  const { method, url } = API_ENDPOINTS.VENDOR_MAIN_CATEGORY_LIST;
  // Make the API call
  return await handleApiCall(method, url);
};

export const vendor_sub_category_list = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_SUB_CATEGORY_LIST;
  // Make the API call
  return await handleApiCall(method, url,data);
};

export const vendor_create_academy = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_CREATE_ACADEMY;
  // Make the API call
  return await handleApiCall(method, url,data);
};
export const vendor_slot_list = async (data) => {
  const { method, url } = API_ENDPOINTS.SLOT_LIST;
  // Make the API call
  return await handleApiCall(method, url,data);
};

export const vendor_approved_slot = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_APPROVED;
  // Make the API call
  return await handleApiCall(method, url,data);
};


export const vendor_approved_bookings= async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_APPROVED_BOOKING;
  // Make the API call
  return await handleApiCall(method, url,data);
};
export const get_slots = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_GET_SLOTS
  return await handleApiCall(method, url, data)
};

export const wellness_get_slot = async (data) => {
  const { method, url } = API_ENDPOINTS.GET_SLOTS_DATA;
  return await handleApiCall(method, url, data);
}

// export const slot_list = async (data) => {
//   const { method, url } = API_ENDPOINTS.GET_SLOT_TIMING;
//   return await handleApiCall(method, url, data);
// }
export const remove_academy_detail = async (data) => {
  const { method, url } = API_ENDPOINTS.REMOVE_ACADEMY_DETAIL
  return await handleApiCall(method, url, data)
}

export const vendor_profile = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_PROFILE_VIEW;
  // Make the API call
  return await handleApiCall(method, url,data);
};

export const vendor_edit_profile = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_EDIT_PROFILE_VIEW;
  // Make the API call
  return await handleApiCall(method, url,data);
};


export const vendor_dashboard = async (data) => {
  const { method, url } = API_ENDPOINTS.DASHBOARD_COUNT;
  return await handleApiCall(method, url,data);
};


export const vendor_acdemy_profile_details = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_ACADEMY_DETAIL;
  // Make the API call
  return await handleApiCall(method, url,data);
};

export const update_slot_status = async (data) => {
  const { method, url } = API_ENDPOINTS.UPDATE_SLOT_STATUS;
  // Make the API call
  return await handleApiCall(method, url,data);
}


export const slots_by_date = async (data) => {
  const { method, url } = API_ENDPOINTS.GET_SLOTS_BY_DATE;
  return await handleApiCall(method, url, data);
}

export const vendor_category_update = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_ACADEMY_DETAIL_UPDATE;
  return await handleApiCall(method, url, data);
}


export const book_current_slot = async (data) => {
  const { method, url } = API_ENDPOINTS.CREATE_SLOTS;
  return await handleApiCall(method, url, data);
}

export const update_slot = async (data) => {
  const { method, url } = API_ENDPOINTS.UPDATE_SLOTS;
  return await handleApiCall(method, url, data);
}

export const forgot_pasword_send_otp = async (data) => {
  const { method, url } = API_ENDPOINTS.FORGOT_PASSWORD;
  return await handleApiCall(method, url, data)
}

export const forgot_pasword_confirmation = async ( data ) => {
  const { method, url } = API_ENDPOINTS.CONFIRM_FORGOT_PASSWORD;
  return await handleApiCall(method, url, data)
}

export const send_otp_login = async (  ) => {
  const { method, url } = API_ENDPOINTS.SEND_OTP;
  return await handleApiCall(method, url)
}

export const verify_send_otp = async ( data ) => {
  const { method, url } = API_ENDPOINTS.VERIFY_OTP;
  return await handleApiCall(method, url, data)
}

export const send_otp_mail = async (  ) => {
  const { method, url } = API_ENDPOINTS.SEND_OTP_EMAIL;
  return await handleApiCall(method, url)
}

export const verify_send_otp_mail = async ( data ) => {
  const { method, url } = API_ENDPOINTS.VERIFY_EMAIL_OTP;
  return await handleApiCall(method, url, data)
}


export const get_notifications = async ( data ) => {
  const { method, url } = API_ENDPOINTS.VENDOR_NOTIFICATION;
  return await handleApiCall(method, url, data)
}

export const markAsRead = async (data) => {
  const { method, url } = API_ENDPOINTS.MARK_AS_READ;
  return await handleApiCall(method, url, data)
}

export const markSingleAsRead = async (data) => {
  const { method, url } = API_ENDPOINTS.MARK_SINGLE_AS_READ;
  return await handleApiCall(method, url, data)
}

export const issueLists = async () => {
  const { method, url } = API_ENDPOINTS.ISSUE_LIST;
  return await handleApiCall(method, url)
}

export const createCustomerSupport = async (data) => {
  const { method, url } = API_ENDPOINTS.CUSTOMER_SUPPORT;
  return await handleApiCall(method, url, data)
}


export const vendorgraphapi = async (data) => {
  const { method, url } = API_ENDPOINTS.VENDOR_GRAPH;
  return await handleApiCall(method, url, data)
}


// Branches

export const branch_list = async(data) => {
  const { method, url } = API_ENDPOINTS.BRANCH_LIST;
  return await handleApiCall(method, url, data)
}

export const branch_list_name = async(data) => {
  const { method, url } = API_ENDPOINTS.BRANCH_LIST_NAME;
  return await handleApiCall(method, url, data)
}




export const branch_add = async(data) => {
  const { method, url } = API_ENDPOINTS.ADD_BRANCH;
  return await handleApiCall(method, url, data)
}

export const edit_branch_status = async(data) => {
  const { method, url } = API_ENDPOINTS.BRANCH_STATUS;
  return await handleApiCall(method, url, data)
}




export const branch_edit = async(data) => {
  const { method, url } = API_ENDPOINTS.EDIT_BRANCH;
  return await handleApiCall(method, url, data)
}

export const branch_delete = async(data) => {
  const { method, url } = API_ENDPOINTS.DELETE_BRANCH;
  return await handleApiCall(method, url, data)
}

export const get_preview_otp = async (data) => {
  const { method, url } = API_ENDPOINTS.GET_PREVIEW_OTP
  return await handleApiCall(method, url, data)
}

export const submit_preview_otp = async (data) => {
  const { method, url } = API_ENDPOINTS.SUBMIT_PREVIEW_OTP
  return await handleApiCall(method, url, data)
}

export const get_decline_reason = async (data) => {
  const { method, url } = API_ENDPOINTS.GET_DECLINE_REASON
  return await handleApiCall(method, url, data)
}


export const get_slot_vendor = async (data) => {
  const { method, url } = API_ENDPOINTS.GET_SLOT_VENDOR
  return await handleApiCall(method, url, data)
}

export const get_academy_branch = async (data) => {
  const { method, url } = API_ENDPOINTS.GET_ACADEMY_BRANCH
  return await handleApiCall(method, url, data)
}
export const category_transfer = async (data) => {
  const { method, url } = API_ENDPOINTS.CATEGORY_TRANSFER
  return await handleApiCall(method, url, data)
}

export const slot_update = async (data) => {
  const { method, url } = API_ENDPOINTS.SLOTS_UPDATE
  return await handleApiCall(method, url, data)
}


export const slots_delete= async (data) => {
  const { method, url } = API_ENDPOINTS.SLOTS_DELETE
  return await handleApiCall(method, url, data)
}

export const vendor_graph = async (data) => {
  const { method, url } = API_ENDPOINTS.REVENUE_GRAPH
  return await handleApiCall(method, url, data)
}