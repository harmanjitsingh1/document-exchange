import { createSlice } from "@reduxjs/toolkit";
import {
  fetchUploadUrlThunk,
  saveFileMetadataThunk,
  fetchDownloadUrlThunk,
  searchFilesThunk,
  getAllFilesThunk,
} from "../thunks/file.thunk.js";

const initialState = {
  files: [],
  searchFiles: [],
  loading: false,
  loadingInitial: false,
  loadingMore: false,
  error: null,
  page: 1,
  hasMore: true,
};

const filesSlice = createSlice({
  name: "files",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetch upload url
      .addCase(fetchUploadUrlThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUploadUrlThunk.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchUploadUrlThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // save file
      .addCase(saveFileMetadataThunk.fulfilled, (state, action) => {
        state.files.unshift(action.payload);
      })

      // search
      .addCase(searchFilesThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(searchFilesThunk.fulfilled, (state, action) => {
        state.searchFiles = action.payload;
        state.loading = false;
      })
      .addCase(searchFilesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      .addCase(fetchDownloadUrlThunk.fulfilled, (state, action) => {
        /* handled in component */
      })



      .addCase(getAllFilesThunk.pending, (state, action) => {
        if (action.meta.arg.page === 1) {
          state.loadingInitial = true;
        } else {
          state.loadingMore = true;
        }
      })
      .addCase(getAllFilesThunk.fulfilled, (state, action) => {
        state.loadingInitial = false;
        state.loadingMore = false;

        if (action.payload.pagination.page > 1) {
          state.files = [
            ...state.files,
            ...action.payload.data,
          ];
        } else {
          state.files = action.payload.data;
        }

        state.page = action.payload.pagination.page;
        state.hasMore = action.payload.pagination.hasMore;
      })
      .addCase(getAllFilesThunk.rejected, (state, action) => {
        state.loadingInitial = false;
        state.loadingMore = false;
        state.error = action.payload;
      });
  },
});

export default filesSlice.reducer;
