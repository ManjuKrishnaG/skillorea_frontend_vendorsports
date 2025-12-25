import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { booking_list} from "../../api_services/apiConfig";

export const booking_list_data = createAsyncThunk(
    "booking/booking_list",
    async (data, { rejectWithValue }) => {
        try {
        const response = await booking_list(data);
        return response;
        } catch (error) {
        return rejectWithValue(error.response?.data || { message: "Something went wrong" });
        }
    }
)

const bookingSlice = createSlice({
    name: "booking",
    initialState: {
        bookingList: [],
        bookingDetail: {},
        loading: false,
        error: null,
    },
    reducers: {
        clearBookingList: (state) => {
            state.bookingList = [];
        },
        clearBookingDetail: (state) => {
            state.bookingDetail = {};
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(booking_list_data.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(booking_list_data.fulfilled, (state, action) => {
                state.loading = false;
                state.bookingList = action.payload;
            })
            .addCase(booking_list_data.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },  
})
export default bookingSlice.reducer;

