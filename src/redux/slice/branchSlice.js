// academyBranchSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { category_transfer, get_academy_branch } from "../../api_services/apiConfig";
// Async thunk for API call
export const fetchAcademyBranch = createAsyncThunk(
  "academyBranch/fetchAcademyBranch",
  async (data, { rejectWithValue }) => {
    try {
      const response = await get_academy_branch(data);
      if (!response.success) {
        return rejectWithValue(response.message);
      }
      return response.data; // we only need the "data" array
    } catch (error) {
      return rejectWithValue(error.message || "Something went wrong");
    }
  }
);


export const academyTransfer = createAsyncThunk(
  "academyBranch/fetchAcademyBranch",
  async (data, { rejectWithValue }) => {
    try {
      const response = await category_transfer(data);
      if (!response.success) {
        return rejectWithValue(response.message);
      }
      return response; 
    } catch (error) {
      return rejectWithValue(error.message || "Something went wrong");
    }
  }
);


// Slice
const academyBranchSlice = createSlice({
  name: "academyBranch",
  initialState: {
    loading: false,
    branches: [],
    error: null,
    count: 0,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAcademyBranch.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAcademyBranch.fulfilled, (state, action) => {
        state.loading = false;
        state.branches = action?.payload;
        state.count = action?.payload?.length;
      })
      .addCase(fetchAcademyBranch.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default academyBranchSlice.reducer;
