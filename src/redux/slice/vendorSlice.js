import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
    register_vendor, login_vendor, vendor_renew, resend_email_otp, vendor_shop_open_close, vendor_main_category_list,
    vendor_sub_category_list, vendor_slot_list, vendor_approved_slot,
    vendor_create_academy, get_slots,
    wellness_get_slot, vendor_profile, vendor_edit_profile, remove_academy_detail, vendor_dashboard, vendor_acdemy_profile_details,
    forgot_pasword_send_otp,
    forgot_pasword_confirmation, verify_send_otp, send_otp_login, get_notifications, vendor_login_with_otp, vendor_verify_login_otp, vendor_approved_bookings,
    markAsRead,
    markSingleAsRead, verify_send_otp_mail, send_otp_mail, update_mobile,
    verify_vendor_confirmation, createCustomerSupport, issueLists, register_vendor_mou, vendornew_password,
    branch_list,
    branch_add,
    branch_edit,
    branch_delete,
    get_preview_otp,
    submit_preview_otp,
    branch_list_name,
    edit_branch_status,
    slot_update,
    slots_delete,
    vendor_graph
} from "../../api_services/apiConfig";



export const login_vendor_details = createAsyncThunk(
    "vendor/login_vendor",
    async (data, { rejectWithValue }) => {
        try {
            const response = await login_vendor(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const change_password_vendor = createAsyncThunk(
    "vendor/vendor-new-password",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendornew_password(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_shop_open_close_api = createAsyncThunk(
    "vendor/shop_open_close",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_shop_open_close(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_academy_profile_details_data = createAsyncThunk(
    "vendor/get_academy_details",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_acdemy_profile_details(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_main_category_data_list = createAsyncThunk(
    "vendor/vendor_main_category_list",
    async (_, { rejectWithValue }) => {
        try {
            const response = await vendor_main_category_list();
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_sub_category_data_list = createAsyncThunk(
    "vendor/vendor_sub_category_list",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_sub_category_list(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const confirm_vendor = createAsyncThunk(
    "vendor/confirm-vendor",
    async (data, { rejectWithValue }) => {
        try {
            const response = await verify_vendor_confirmation(data);
            if (response.status === 'error' || response.error) {
                return rejectWithValue(response);
            }

            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }

)

export const update_mobile_no = createAsyncThunk(
    "vendor/edit_mobile",
    async (data, { rejectWithValue }) => {
        try {
            const response = await update_mobile(data);
            if (response.status === 'error' || response.error) {
                return rejectWithValue(response);
            }

            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }

)

export const resend_email_otp_data = createAsyncThunk(
    "vendor/resend_email_otp",
    async (data, { rejectWithValue }) => {
        try {
            const response = await resend_email_otp(data);
            if (response.status === 'error' || response.error) {
                return rejectWithValue(response);
            }

            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_login_with_otp_data = createAsyncThunk(
    "vendor/vendor_login_with_otp_data",
    async (data, { rejectWithValue }) => {
        try {            // Call the API to send OTP for vendor login
            const response = await vendor_login_with_otp(data);
            if (response.status === 'error' || response.error) {
                return rejectWithValue(response);
            }

            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)
export const vendor_verify_login_otp_data = createAsyncThunk(
    "vendor/vendor_verify_login_otp",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_verify_login_otp(data);
            if (response.status === 'error' || response.error) {
                return rejectWithValue(response);
            }

            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const register_vendor_details = createAsyncThunk(
    "vendor/register_vendor",
    async (data, { rejectWithValue }) => {
        try {
            const response = await register_vendor(data);
            if (response.status === 'error' || response.error) {
                return rejectWithValue(response);
            }

            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const create_vendor_mou = createAsyncThunk(
    "vendor/create_vendor_mou",
    async (data, { rejectWithValue }) => {
        try {
            const response = await register_vendor_mou(data);
            if (response.status === 'error' || response.error) {
                return rejectWithValue(response);
            }

            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const renew_session = createAsyncThunk(
    "vendor/renew_session",
    async (_, { rejectWithValue }) => {
        try {
            const response = await vendor_renew();


            return response;
        } catch (error) {
            // Clear any existing tokens if renewal fails
            return rejectWithValue(error.response?.data || { message: 'Session expired' });
        }
    }
)

export const logout_vendor = createAsyncThunk(
    "vendor/logout",
    async (_, { rejectWithValue }) => {
        try {
            const response = await logout(); // Call the API to invalidate the session
            return { success: true, message: response.message };
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Logout failed' });
        }
    }
)

// Helper function to get token from localStorage
const getInitialToken = () => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('accessToken') || null;
    }
    return null;
};

export const vendor_slot_data_list = createAsyncThunk(
    "vendor/vendor_slot_list",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_slot_list(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_approved_slot_api = createAsyncThunk(
    "vendor/vendorslot",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_approved_slot(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_approved_slot_booking = createAsyncThunk(
    "vendor/vendorslot",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_approved_bookings(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_get_profile_data = createAsyncThunk(
    "vendor/vendor_get_profile",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_profile(data)
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong!" })
        }
    }
)

export const vendor_edit_get_profile_data = createAsyncThunk(
    "vendor/vendor_get_profile",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_edit_profile(data)
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong!" })
        }
    }
)


export const vendor_get_slots = createAsyncThunk(
    "vendor/vendor_get_slots",
    async (data, { rejectWithValue }) => {
        try {
            const response = await get_slots(data)
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong!" })
        }
    }
)


export const get_all_slots = createAsyncThunk(
    'wellness/get_all_slots',
    async (data, { rejectWithValue }) => {
        try {
            const response = await wellness_get_slot(data)
            return response.data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const get_all_dashboard_api = createAsyncThunk(
    'wellness/dashboard',
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_dashboard(data)
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const remove_academy_detail_data = createAsyncThunk(
    "vendor/remove_academy_details",
    async (data, { rejectWithValue }) => {
        try {
            const response = await remove_academy_detail(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_create_academy_data = createAsyncThunk(
    "vendor/vendor_create_academy",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_create_academy(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const forgotPassword = createAsyncThunk(
    "vendor/forgot-password",
    async (data, { rejectWithValue }) => {
        try {
            const response = await forgot_pasword_send_otp(data)
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong" })
        }
    }
)


export const confirmForgotPassword = createAsyncThunk(
    "vendor/confirm-forgot-password",
    async (data, { rejectWithValue }) => {
        try {
            const response = await forgot_pasword_confirmation(data)
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong" })
        }
    }
)


export const sendotpforvendor = createAsyncThunk(
    "vendor/sendotps",
    async (_, { rejectWithValue }) => {
        try {
            const response = await send_otp_login()
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong" })
        }
    }
)

export const verifyvendorotp = createAsyncThunk(
    "vendor/confirm-forgot-password",
    async (data, { rejectWithValue }) => {
        try {
            const response = await verify_send_otp(data)
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong" })
        }
    }
)


export const sendotpforemail = createAsyncThunk(
    "vendor/sendotpmail",
    async (_, { rejectWithValue }) => {
        try {
            const response = await send_otp_mail()
            console.log(response, "resssssssss")
            return response

        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong" })
        }
    }
)

export const verifyvendorotpforemail = createAsyncThunk(
    "vendor/confirm-forgot-password",
    async (data, { rejectWithValue }) => {
        try {
            const response = await verify_send_otp_mail(data)
            console.log(data)
            return response
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong" })
        }
    }
)

export const vendor_notification_list = createAsyncThunk(
    "vendor/vendor_notification_list",
    async (data, { rejectWithValue }) => {
        try {
            const response = await get_notifications(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_mark_as_read = createAsyncThunk(
    "vendor/vendor_mark_as_read",
    async (data, { rejectWithValue }) => {
        try {
            const response = await markAsRead(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)


export const vendor_mark_single_as_read = createAsyncThunk(
    "vendor/vendor_mark_single_as_read",
    async (data, { rejectWithValue }) => {
        try {
            const response = await markSingleAsRead(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)


export const vendor_issue_list = createAsyncThunk(
    "vendor/issues",
    async (_, { rejectWithValue }) => {
        try {
            const response = await issueLists();
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_customer_support = createAsyncThunk(
    "vendor/customersupport",
    async (data, { rejectWithValue }) => {
        try {
            const response = await createCustomerSupport(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_list_branch = createAsyncThunk(
    "vendor/list_branch",
    async (data, { rejectWithValue }) => {
        try {
            const response = await branch_list(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_list_branch_name = createAsyncThunk(
    "vendor/list_branch_name",
    async (data, { rejectWithValue }) => {
        try {
            const response = await branch_list_name(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const branch_edit_status = createAsyncThunk(
    "vendor/branch_edit_status",
    async (data, { rejectWithValue }) => {
        try {
            const response = await edit_branch_status(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)



export const slot_time_update = createAsyncThunk(
    "vendor/branch_edit_status",
    async (data, { rejectWithValue }) => {
        try {
            const response = await slot_update(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)


    export const multipleslots_delete = createAsyncThunk(
        "vendor/branch_edit_status",
        async (data, { rejectWithValue }) => {
            try {
                const response = await slots_delete(data);
                return response;
            } catch (error) {
                return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
            }
        }
    )






export const vendor_create_branch = createAsyncThunk(
    "vendor/vendor_create_branch",
    async (data, { rejectWithValue }) => {
        try {
            const response = await branch_add(data);
            console.log("action.payload", response)
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)


export const vendor_edit_branch = createAsyncThunk(
    "vendor/vendor_edit_branch",
    async (data, { rejectWithValue }) => {
        try {
            const response = await branch_edit(data);
            console.log("action.payload", response)
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_delete_branch = createAsyncThunk(
    "vendor/vendor_delete_branch",
    async (data, { rejectWithValue }) => {
        try {
            const response = await branch_delete(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)




export const vendor_get_otp = createAsyncThunk(
    "vendor/vendor_get_otp",
    async (data, { rejectWithValue }) => {
        try {
            const response = await get_preview_otp(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_verify_otp = createAsyncThunk(
    "vendor/vendor_verify_otp",
    async (data, { rejectWithValue }) => {
        try {
            const response = await submit_preview_otp(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const vendor_graph_revenue = createAsyncThunk(
    "vendor/graph-revenue",
    async (data, { rejectWithValue }) => {
        try {
            const response = await vendor_graph(data);
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
);


const vendorSlice = createSlice({
    name: "vendor",
    initialState: {
        loading: false,
        error: null,
        slots: null,
        vendorDetails: null,
        isAuthenticated: !!getInitialToken(),
        accessToken: getInitialToken(),
        forgotPassword_loading: false,
        notifications: null,
        notificationLoading: false,
        notificationError: null,
        otpLoading: false,
        issueError: null,
        issueLoading: false,
        otpError: null,
        isResetPasswordLoading: false,
        branchList: null,
        branchListLoading: false,
        branchListError: null,
         branchListName: null,
        branchListNameLoading: false,
        branchListNameError: null,
        branchTotalPages : 0,
        addBranchLoading : false,
        addBranch : null,
        addBranchError : null,
        editBranchLoading : false,
        deleteBranchLoading : false,
        previewOTPLoading : false,
        previewOTP : null,
        verifyOtpRejected : "",
        vendorGraphLoading: false,
        vendorGraphData: null,
        vendorGraphError: null
    },
    reducers: {
        setVendorDetails: (state, action) => {
            state.vendorDetails = action.payload;
        },
        clearAuth: (state) => {
            state.accessToken = null;
            state.isAuthenticated = false;
            state.vendorDetails = null;
            localStorage.removeItem('accessToken');
        },
    updateBranchStatusLocal: (state, action) => {
      const branch = state.data?.find(b => b._id === action.payload.branchId);
      if (branch) {
        branch.status = action.payload.status;
      }
    },
    },
    extraReducers: (builder) => {
        builder
            .addCase(login_vendor_details.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login_vendor_details.fulfilled, (state, action) => {
                state.loading = false;
                state.vendorDetails = action.payload?.userDetails;
                state.accessToken = action.payload?.tokens?.accessToken;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(login_vendor_details.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.isAuthenticated = false;
                state.accessToken = null;
            })
            .addCase(renew_session.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(renew_session.fulfilled, (state, action) => {
                state.loading = false;
                state.vendorDetails = action.payload?.userDetails || action.payload;
                state.isAuthenticated = true;
                state.accessToken = action.payload?.accessToken || action.payload?.tokens?.accessToken;
                state.error = null;
            })
            .addCase(renew_session.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.isAuthenticated = false;
                state.accessToken = null;
                state.vendorDetails = null;
            })
            .addCase(register_vendor_details.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(register_vendor_details.fulfilled, (state, action) => {
                state.loading = false;
                state.vendorDetails = action.payload;
                state.error = null;
            })
            .addCase(register_vendor_details.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(logout_vendor.fulfilled, (state) => {
                state.accessToken = null;
                state.isAuthenticated = false;
                state.vendorDetails = null;
                state.error = null;
            })
            .addCase(logout_vendor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(vendor_slot_data_list.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(vendor_slot_data_list.fulfilled, (state, action) => {
                state.loading = false;
                state.vendorDetails = action.payload?.userDetails;
                state.accessToken = action.payload?.tokens?.accessToken;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(vendor_slot_data_list.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.isAuthenticated = false;
                state.accessToken = null;
            })
            .addCase(vendor_get_slots.pending, (state) => {
                state.loading = false;
                state.error = null
            })
            .addCase(vendor_get_slots.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.slots = action.payload
            })
            .addCase(vendor_get_slots.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload
            })
            .addCase(get_all_slots.pending, (state, action) => {
                state.loading = true;
            })
            .addCase(get_all_slots.fulfilled, (state, action) => {
                state.loading = false;
                state.allSlots = action.payload?.data?.available_time;
            })
            .addCase(get_all_slots.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(vendor_approved_slot_api.pending, (state) => {
                state.loading = false;
                state.error = null
            })
            .addCase(vendor_approved_slot_api.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.slots = action.payload
            })
            .addCase(vendor_approved_slot_api.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload
            })
            .addCase(get_all_dashboard_api.pending, (state) => {
                state.loading = false;
                state.error = null
            })
            .addCase(vendor_academy_profile_details_data.pending, (state) => {
                state.loading = false;
                state.error = null
            })
            .addCase(vendor_academy_profile_details_data.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.slots = action.payload
            })
            .addCase(vendor_academy_profile_details_data.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload
            })
            .addCase(forgotPassword.pending, (state) => {
                state.forgotPassword_loading = true;
                state.error = null
            })
            .addCase(forgotPassword.fulfilled, (state, action) => {
                state.forgotPassword_loading = false
                state.error = null
            }
            )
            .addCase(forgotPassword.rejected, (state, action) => {
                state.forgotPassword_loading = false;
                state.error = action.payload
            })
            .addCase(confirmForgotPassword.pending, (state) => {
                state.forgotPassword_loading = true;
                state.error = null
            })
            .addCase(confirmForgotPassword.fulfilled, (state, action) => {
                state.forgotPassword_loading = false
                state.error = null
            }
            )
            .addCase(confirmForgotPassword.rejected, (state, action) => {
                state.forgotPassword_loading = false;
                state.error = action.payload
            })
            .addCase(vendor_mark_as_read.pending, (state) => {
                state.loading = true;
                state.error = null
            })
            .addCase(vendor_mark_as_read.fulfilled, (state, action) => {
                state.loading = false
                state.error = null
            }
            )
            .addCase(vendor_mark_as_read.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload
            })
            .addCase(vendor_mark_single_as_read.pending, (state) => {
                state.loading = true;
                state.error = null
            })
            .addCase(vendor_mark_single_as_read.fulfilled, (state, action) => {
                state.loading = false
                state.error = null
            }
            )
            .addCase(vendor_mark_single_as_read.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload
            })
            .addCase(vendor_notification_list.pending, (state) => {
                state.notificationLoading = true;
                state.notificationError = null
            })
            .addCase(vendor_notification_list.fulfilled, (state, action) => {
                state.notificationLoading = false
                state.notifications = action.payload?.data || []
                state.notificationError = null
            }
            )
            .addCase(vendor_notification_list.rejected, (state, action) => {
                state.notificationLoading = false;
                state.notificationError = action.payload
            })
            .addCase(sendotpforvendor.pending, (state) => {
                state.otpLoading = true;
                state.otpError = null;
            })
            .addCase(sendotpforvendor.fulfilled, (state) => {
                state.otpLoading = false;
            })
            .addCase(sendotpforvendor.rejected, (state, action) => {
                state.otpLoading = false;
                state.otpError = action.payload;
            })
            .addCase(vendor_issue_list.pending, (state) => {
                state.issueLoading = true;
                state.issueError = null;
            })
            .addCase(vendor_issue_list.fulfilled, (state, action) => {
                state.issueLoading = false;
            })
            .addCase(vendor_issue_list.rejected, (state, action) => {
                state.issueLoading = false;
                state.issueError = action.payload;
            })
            .addCase(change_password_vendor.pending, (state) => {
                state.isResetPasswordLoading = true;
            })
            .addCase(change_password_vendor.fulfilled, (state) => {
                state.isResetPasswordLoading = false;
            })
            .addCase(change_password_vendor.rejected, (state, action) => {
                state.isResetPasswordLoading = false;
            })

            .addCase(vendor_list_branch.pending, (state) => {
                state.branchListLoading = true;
                state.branchList = null
                state.branchListError = null
            })
            .addCase(vendor_list_branch.fulfilled, (state, action) => {
                state.branchListLoading = false;
                state.branchList = action.payload?.data
                state.branchTotalPages = action?.payload?.totalPages
                state.branchListError = null

            })
            .addCase(vendor_list_branch.rejected, (state, action) => {
                state.branchListLoading = false;
                state.branchListError = action.payload
                state.branchList = null

            })
            .addCase(vendor_list_branch_name.pending, (state) => {
                state.branchListNameLoading = true;
                state.branchListName = null
                state.branchListNameError = null
            })
            .addCase(vendor_list_branch_name.fulfilled, (state, action) => {
                state.branchListNameLoading = false;
                state.branchListName = action.payload?.data
                state.branchTotalPages = action?.payload?.totalPages
                state.branchListNameError = null

            })
            .addCase(vendor_list_branch_name.rejected, (state, action) => {
                state.branchListNameLoading = false;
                state.branchListNameError = action.payload
                state.branchListName = null

            })
             .addCase(vendor_create_branch.pending, (state) => {
                state.addBranchLoading = true;
                state.addBranch = null
                state.addBranchError = null
            })
            .addCase(vendor_create_branch.fulfilled, (state, action) => {
                state.addBranchLoading = false;
                state.addBranch = action.payload?.data
                state.addBranchError = null

            })
            .addCase(vendor_create_branch.rejected, (state, action) => {
                state.addBranchLoading = false;
                state.addBranchError = action.payload
                state.addBranch = null

            })

            .addCase(vendor_edit_branch.pending, (state) => {
                state.editBranchLoading = true;
            })
            .addCase(vendor_edit_branch.fulfilled, (state, action) => {
                state.editBranchLoading = false;
            })
            .addCase(vendor_edit_branch.rejected, (state, action) => {
                state.editBranchLoading = false;
            })


            .addCase(vendor_delete_branch.pending, (state) => {
                state.deleteBranchLoading = true;
            })
            .addCase(vendor_delete_branch.fulfilled, (state, action) => {
                state.deleteBranchLoading = false;
                
            })
            .addCase(vendor_delete_branch.rejected, (state, action) => {
                state.deleteBranchLoading = false;
            })

            .addCase(vendor_get_otp.pending, (state) => {
                state.previewOTPLoading = true;
            })
            .addCase(vendor_get_otp.fulfilled, (state, action) => {
                state.previewOTPLoading = false;
                state.previewOTP = action.payload
            })
            .addCase(vendor_get_otp.rejected, (state, action) => {
                state.previewOTPLoading = false;
            })
             .addCase(vendor_verify_otp.pending, (state) => {
                state.verifyOtpLoading = true;
                state.verifyOtpRejected = null
            })
            .addCase(vendor_verify_otp.fulfilled, (state, action) => {
                state.verifyOtpLoading = false;
                state.verifyOtpRejected = null
            })
            .addCase(vendor_verify_otp.rejected, (state, action) => {
                state.verifyOtpLoading = false;
                state.verifyOtpRejected = action.payload?.message || "Failed to verify OTP"
            })

       .addCase(vendor_graph_revenue.pending, (state) => {
                state.vendorGraphLoading = true;
                state.vendorGraphError = null;
                state.vendorGraphData = null;
            })
            .addCase(vendor_graph_revenue.fulfilled, (state, action) => {
                state.vendorGraphLoading = false;
                state.vendorGraphData = action.payload;
                state.vendorGraphError = null;
            })
            .addCase(vendor_graph_revenue.rejected, (state, action) => {
                state.vendorGraphLoading = false;
                state.vendorGraphError = action.payload?.message || "Failed to fetch graph data";
                state.vendorGraphData = null;
            })



            



            



            


            



            
















    }

});





export default vendorSlice.reducer;
export const { setVendorDetails, clearAuth, updateBranchStatusLocal } = vendorSlice.actions;