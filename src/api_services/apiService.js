export const API_ENDPOINTS = {
    VENDOR_LOGIN: {
        url: "/vendormou/moulogin",
        method: "POST"
    },

    VENDOR_REGISTER: {
        url: "/vendor/createvendor",
        method: "POST"
    },

    VENDOR_REGISTER_MOU: {
        url: "/vendormou/createmou",
        method: "POST"
    },

    VENDOR_MOU_PDF: {
        url: "/vendormou/vendorpdf",
        method: "POST"
    },
    VENDOR_NEW_PASSWORD: {
        url: "/vendor/generate-new-password",
        method: "POST"
    },

    COUNTRY_LIST: {
        url: "/utils/country/list",
        method: "GET",
    },

    STATE_LIST: {
        url: "/utils/state/list",
        method: "POST",
    },

    CITY_LIST: {
        url: "/utils/city/list",
        method: "POST",
    },

    WELLNESS_DETAIL_LIST: {
        url: "/academybooking/getallcategorieslistbyvendor",
        method: 'POST',
    },

    VENDOR_RENEW_SESSION: {
        url: "/vendor/renew-vendor",
        method: "GET"
    },

    VENDOR_LOGOUT: {
        url: "/vendor/logout",
        method: "POST"
    },

    LOCALITY_LIST: {
        url: "/utils/locality/list",
        method: "POST",
    },

    BOOKING_LIST: {
        url: "/vendor/getbookingforvendor",
        method: "POST",
    },

    VENDOR_CONFIRMATION: {
        url: "/vendor/vendorconfirmation",
        method: 'POST'
    },

    RESEND_CONFIRMATION: {
        url: "/vendor/resend-confirmation",
        method: 'POST'
    },

    VENDOR_SHOP_OPEN_CLOSE: {
        url: "/academybooking/shoponoff",
        method: 'POST'
    },

    VENDOR_MAIN_CATEGORY_LIST: {
        url: "/vendor/listmaincategory",
        method: 'GET'
    },

    VENDOR_SUB_CATEGORY_LIST: {
        url: "/vendor/getsubcategory",
        method: 'POST'
    },

    VENDOR_SLOT_TIMING_LIST: {
        url: "/vendor/getsubcategory",
        method: 'POST'
    },

    VENDOR_CREATE_ACADEMY: {
        url: "/vendor/createacademy",
        method: 'POST'
    },

    SLOT_LIST: {
        url: "/academybooking/listslots",
        method: 'POST'
    },

    GET_SLOTS_BY_DATE: {
        url: "/academybooking/getslots/vendor",
        method: "POST"
    },

    VENDOR_APPROVED_BOOKING: {
        url: "/academybooking/verifybookingotp",
        method: 'POST'
    },

    VENDOR_APPROVED: {
        url: "/academybooking/approvedslot",
        method: 'PUT'
    },

    VENDOR_GET_SLOTS: {
        url: "/vendorclub/readclubdetails",
        method: "POST"
    },

    GET_SLOTS_DATA: {
        url: "/academybooking/listslots",
        method: "POST"
    },

    GET_AVAILABLE_SLOTS: {
        url: "/vendorclub/getslotforacademy",
        method: "POST"
    },

    GET_SLOT_TIMING: {

        url: "/academybooking/readclubdetails",
        method: "POST"
    },

    VENDOR_PROFILE_VIEW: {
        url: "/vendor/vendorprofile",
        method: "POST"
    },

    REMOVE_ACADEMY_DETAIL: {
        url: "/vendor/removeacademydetail",
        method: "POST"
    },

    DASHBOARD_COUNT: {
        url: "/academybooking/dashboarddata",
        method: "POST"
    },

    VENDOR_ACADEMY_DETAIL: {
        url: "/academybooking/getacademydetails",
        method: "POST"
    },

    VENDOR_EDIT_PROFILE_VIEW: {
        url: "/vendor/vendoreditprofile",
        method: "POST"
    },

    VENDOR_ACADEMY_DETAIL_UPDATE: {
        url: "/vendor/editacademydetails",
        method: "PUT"
    },

    CREATE_SLOTS: {
        url: "/academybooking/slotcreation",
        method: 'POST'
    },

    UPDATE_SLOTS: {
        url: "/academybooking/editslot",
        method: "PUT"
    },

    FORGOT_PASSWORD: {
        url: "/vendor/forgot-password",
        method: "POST"
    },

    CONFIRM_FORGOT_PASSWORD: {
        url: "/vendor/confirm-forgot-password",
        method: "POST"
    },
    SEND_OTP: {
        url: "/vendor/sendotp",
        method: "GET"
    },
    VERIFY_OTP: {
        url: "/vendor/verifyotp",
        method: "POST"
    },

    SEND_OTP_EMAIL: {
        url: "/vendor/sendotptoemail",
        method: "GET"
    },

    VERIFY_EMAIL_OTP: {
        url: "vendor/email/verifyemailid",
        method: "POST"
    },

    EDIT_MOBILE: {
        url: "vendor/updatemobileno",
        method: "POST"
    },

    VENDOR_NOTIFICATION: {
        url: "/utils/getnotifications",
        method: "POST"
    },
    VENDOR_LOGIN_WITH_OTP: {
        url: "/vendor/login_with_otp",
        method: "POST"
    },
    VENDOR_LOGIN_VERIFY_WITH_OTP: {
        url: "/vendor/verify_login_with_otp",
        method: "POST"
    },
    MARK_AS_READ: {
        url: "/utils/readallnotifications",
        method: "PUT"
    },
    MARK_SINGLE_AS_READ: {
        url: "/utils/readnotifications",
        method: "PUT"
    },
    ISSUE_LIST: {
        url: "/issue/getall",
        method: "POST"
    },
    CUSTOMER_SUPPORT: {
        url: "/customer-support-login",
        method: "POST"
    },

    VENDOR_GRAPH: {
        url: "/academybooking/monthgraph",
        method: "POST"
    },

    // BRANCHES

    BRANCH_LIST: {
        url: "/vendormou/branches_list",
        method: "POST"
    },

    BRANCH_LIST_NAME: {
        url: "/vendormou/branches_list_name",
        method: "POST"
    },




    ADD_BRANCH: {
        url: "/vendormou/create_branch",
        method: "POST"
    },

    BRANCH_STATUS: {
        url: "/vendormou/inactive_branch",
        method: "POST"
    },
    EDIT_BRANCH: {
        url: "/vendormou/edit_branch",
        method: "PUT"
    },




    DELETE_BRANCH: {
        url: "/vendormou/remove_branch",
        method: "POST"
    },
    GET_PREVIEW_OTP: {
        url: "/vendormou/send_otp",
        method: "POST"
    },

    SUBMIT_PREVIEW_OTP: {
        url: "/vendormou/verify_send_otp",
        method: "POST"
    },

    GET_DECLINE_REASON : {
        url : "/utils/getDeclineReasons",
        method : "POST"
    },
    GET_SLOT_VENDOR:{
        url:"/vendor/getbookingforvendorslot",
        method:"POST"
    },
    GET_ACADEMY_BRANCH:{
        url:"/vendormou/categories_list",
        method:"POST"
    },

    CATEGORY_TRANSFER:{
        url:"/vendormou/categories_transfer",
        method:"POST"
    },
    SLOTS_UPDATE:{
        url:"/academybooking/slots/update",
        method:"POST"
    },
    SLOTS_DELETE:{
        url:"/academybooking/slots/delete",
        method:"POST"
    },
    REVENUE_GRAPH:{
        url:"/academybooking/revenue",
        method:"POST"
    }

}