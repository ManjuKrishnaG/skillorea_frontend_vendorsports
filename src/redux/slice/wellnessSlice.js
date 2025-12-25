import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { book_current_slot, slots_by_date, update_slot, wellness_detail_list } from '../../api_services/apiConfig';
// import { available_slots, book_current_slot, get_games_by_location, wellness_get_slot } from '../../api_services/super_admin/apiService';

// Async thunk for Superadmin School list
export const wellness_detail_list_data = createAsyncThunk(
  "wellness/details", // ✅ Give a proper action name
  async (data, { rejectWithValue }) => {
    try {       
      const response = await wellness_detail_list(data);      
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Something went wrong" });
    }
  }
);

export const Get_by_location = createAsyncThunk(
    'wellness/Get_by_location',
    async (data, { rejectWithValue }) => {
        try {
            const response = await get_games_by_location(data)
            return response.data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
        }
    }
)

export const read_category_detail = createAsyncThunk(
  'wellness/read_category_detail',
  async ( data, { rejectWithValue }) => {
    try {
     const response = await wellness_category_view(data)
     return response
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
    }
  }
)
  
export const get_all_slots = createAsyncThunk(
  'wellness/get_all_slots',
  async ( data, { rejectWithValue }) => {
    try {
     const response = await wellness_get_slot(data)
     return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
    }
  }
)

export const get_available_slots = createAsyncThunk(
  'wellness/get_available_slots',
  async ( data, { rejectWithValue }) => {
    try {
      const response = await available_slots(data)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
    }
  }
)

export const get_available_slots_by_date = createAsyncThunk(
  'wellness/get_available_slots_by_date',
  async ( data, { rejectWithValue }) => {
    try {
      const response = await slots_by_date(data)
      return response
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Something went wrong!' });
    }
  }
)

export const book_slot = createAsyncThunk(
  "wellness/book_slot",
  async ( data, { rejectWithValue} ) => {
    try {
      const response = await book_current_slot(data)
      console.log(response,"Response from API")
      
      // Check if the API wrapper transformed the error response
      if (response?.status === 'error') {
        return rejectWithValue({ 
          error: response.message,
          message: response.message,
          status: response.status
        });
      }
      
      return response
    } catch (error) {
      console.log("Booking slot error:", error);
      
      // Handle actual HTTP errors
      const errorData = error.response?.data;
      const errorMessage = errorData?.error || errorData?.message || 'Something went wrong!';
      
      return rejectWithValue({ 
        error: errorMessage,
        message: errorMessage,
        statusCode: errorData?.statusCode,
        ...errorData
      });
    }
  }
)

export const update_slot_status = createAsyncThunk(
  "wellness/update_slot_status",
  async (data, { rejectWithValue }) => {
    try {
      const response = await update_slot(data); 
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Something went wrong!" });
    }
  }
);

export const issues_list_api = createAsyncThunk(
  "wellness/issues_list",
  async (_, { rejectWithValue }) => {
    try {
      const response = await update_slot(); 
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Something went wrong!" });
    }
  }
);

const wellnessSlice = createSlice({
  name: "wellness",
  initialState: { 
    wellness: [],  
    sportsDetails : [],
    loading: false,
    error: null,
    detailedView : [],
    allSlots : null,
    availableSlots : null,
    bookedSlot : null,
    bookedDetails : null
  },
  reducers : {
    setSportsDetails : (state, action) => {
        state.sportsDetails = action.payload
    },
    setDetailedView : (state, action) => {
        state.detailedView = action.payload
    },
    setBookedDetails : (state, action) => {
        state.bookedDetails = action.payload
    }
},
  extraReducers: (builder) => {
    builder
      .addCase(wellness_detail_list_data.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(wellness_detail_list_data.fulfilled, (state, action) => {
        state.loading = false;
        state.schools = action.payload.data;
        state.totalPages = action.payload.totalPages || 0;
      })
      .addCase(wellness_detail_list_data.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch schools';
      })
      .addCase(Get_by_location.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(Get_by_location.fulfilled, (state, action) => {
        state.loading = false;
        state.sportsDetails = action.payload.data;
      })
      .addCase(Get_by_location.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(read_category_detail.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(read_category_detail.fulfilled, (state, action) => {
        state.loading = false;
        state.detailedView = action.payload.data;
      })
      .addCase(read_category_detail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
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
      .addCase(get_available_slots.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(get_available_slots.fulfilled, (state, action) => {
        state.loading = false;
        state.availableSlots = action.payload.data;
      })
      .addCase(get_available_slots.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(book_slot.pending, (state, action) => {
        state.loading = false
      })
      .addCase(book_slot.fulfilled, (state, action) => {
        state.bookedSlot = action.payload
        state.loading = false
      })
      .addCase(book_slot.rejected, (state, action) => {
        state.error = action.payload
        state.loading = false
      })
      .addCase(get_available_slots_by_date.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(get_available_slots_by_date.fulfilled, (state, action) => {
        state.loading = false;
        state.availableSlots = action.payload;
      })
      .addCase(get_available_slots_by_date.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
  },
});

export const { setSportsDetails, setDetailedView, setBookedDetails } = wellnessSlice.actions
export default wellnessSlice.reducer;