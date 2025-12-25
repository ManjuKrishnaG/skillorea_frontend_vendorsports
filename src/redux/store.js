import { configureStore } from "@reduxjs/toolkit";
import vendorReducer from "./slice/vendorSlice";
import wellnessReducer from "./slice/wellnessSlice";
import bookingReducer from "./slice/bookingSlice";
import branchReducer from "./slice/branchSlice";


const store = configureStore({
    reducer : {
        wellness:wellnessReducer,
        vendor : vendorReducer,
        booking :bookingReducer,
        academyBranch : branchReducer
    }
})

export default store