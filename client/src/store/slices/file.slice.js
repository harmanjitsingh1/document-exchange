// import { createSlice } from "@reduxjs/toolkit";
// import {
//   fetchUploadUrlThunk,
//   saveFileMetadataThunk,
//   fetchDownloadUrlThunk,
//   searchFilesThunk,
//   getAllFilesThunk,
// } from "../thunks/file.thunk.js";

// const initialState = {
//   files: [],
//   searchFiles: [],
//   loading: false,
//   error: null,
//   page: 1,
//   hasMore: true,
// };

// const filesSlice = createSlice({
//   name: "files",
//   initialState,
//   reducers: {},
//   extraReducers: (builder) => {
//     builder
//       // fetch upload url
//       .addCase(fetchUploadUrlThunk.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(fetchUploadUrlThunk.fulfilled, (state) => {
//         state.loading = false;
//       })
//       .addCase(fetchUploadUrlThunk.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.error.message;
//       })

//       // save file
//       .addCase(saveFileMetadataThunk.fulfilled, (state, action) => {
//         state.files.unshift(action.payload);
//       })

//       // search
//       .addCase(searchFilesThunk.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(searchFilesThunk.fulfilled, (state, action) => {
//         state.searchFiles = action.payload;
//         state.loading = false;
//       })
//       .addCase(searchFilesThunk.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.error.message;
//       })

//       .addCase(fetchDownloadUrlThunk.fulfilled, (state, action) => {
//         /* handled in component */
//       })

//       .addCase(getAllFilesThunk.pending, (state, action) => {
//         if (action.meta.arg.page === 1) {
//           state.loading = true;
//         } else {
//           state.loading = true;
//         }
//       })
//       .addCase(getAllFilesThunk.fulfilled, (state, action) => {
//         state.loading = false;
//         state.loading = false;

//         if (action.payload.pagination.page > 1) {
//           state.files = [
//             ...state.files,
//             ...action.payload.data,
//           ];
//         } else {
//           state.files = action.payload.data;
//         }

//         state.page = action.payload.pagination.page;
//         state.hasMore = action.payload.pagination.hasMore;
//       })
//       .addCase(getAllFilesThunk.rejected, (state, action) => {
//         state.loading = false;
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export default filesSlice.reducer;

// store/slices/file.slice.js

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
  filesPage: 1,
  filesHasMore: true,
  filesLoading: false,

  searchFiles: [],
  searchPage: 1,
  searchHasMore: true,
  searchLoading: false,
  currentQuery: "",

  loadingMore: false,

  loadingDownload: false,
  error: null,
};

const filesSlice = createSlice({
  name: "files",
  initialState,
  reducers: {
    resetSearch(state) {
      state.searchFiles = [];
      state.searchPage = 1;
      state.searchHasMore = true;
      state.currentQuery = "";
      state.searchLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUploadUrlThunk.pending, (state) => {
        state.filesLoading = true;
      })
      .addCase(fetchUploadUrlThunk.fulfilled, (state) => {
        state.filesLoading = false;
      })
      .addCase(fetchUploadUrlThunk.rejected, (state, action) => {
        state.filesLoading = false;
        state.error = action.error.message;
      })

      .addCase(saveFileMetadataThunk.fulfilled, (state, action) => {
        state.files.unshift(action.payload);
      })

      .addCase(searchFilesThunk.pending, (state, action) => {
        const page = action.meta.arg?.page || 1;
        if (page === 1) {
          state.searchFiles = [];
          state.searchPage = 1;
          state.searchHasMore = true;
          state.searchLoading = true;
        } else {
          state.loadingMore = true;
        }
      })
      .addCase(searchFilesThunk.fulfilled, (state, action) => {
        const { files, pagination, query } = action.payload;
        state.currentQuery = query;
        state.searchLoading = false;
        state.loadingMore = false;
        
        if (pagination.page > 1) {
          state.searchFiles = [...state.searchFiles, ...files];
        } else {
          state.searchFiles = files;
        }
        state.searchPage = pagination.page;
        state.searchHasMore = pagination.hasMore;
      })
      .addCase(searchFilesThunk.rejected, (state, action) => {
        state.searchLoading = false;
        state.loadingMore = false;
        state.error = action.payload?.message || action.error.message;
      })

      .addCase(fetchDownloadUrlThunk.fulfilled, () => {})

      .addCase(getAllFilesThunk.pending, (state, action) => {
        const page = action.meta.arg?.page || 1;
        if (page === 1) {
          state.files = [];
          state.filesHasMore = true;
          state.filesLoading = true;
          state.filesPage = 1;
        } else {
          state.loadingMore = true;
        }
      })
      .addCase(getAllFilesThunk.fulfilled, (state, action) => {
        const { data, pagination } = action.payload;
        state.filesLoading = false;
        state.loadingMore = false;
        
        if (pagination.page > 1) {
          state.files = [...state.files, ...data];
        } else {
          state.files = data;
        }
        state.filesPage = pagination.page;
        state.filesHasMore = pagination.hasMore;
      })
      .addCase(getAllFilesThunk.rejected, (state, action) => {
        state.filesLoading = false;
        state.loadingMore = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { resetSearch } = filesSlice.actions;
export default filesSlice.reducer;
