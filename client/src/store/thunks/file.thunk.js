import { createAsyncThunk } from "@reduxjs/toolkit";
import { API } from "@/lib/axios.js";

export const fetchUploadUrlThunk = createAsyncThunk(
  "file/fetchUploadUrl",
  async ({ fileName, fileType }, { rejectWithValue }) => {
    try {
      const res = await API.post("/file/get-upload-url", {
        fileName,
        fileType,
      });
      return res.data; // { uploadUrl, fileKey }
    } catch (error) {
      return rejectWithValue({
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
      });
    }
  }
);

export const saveFileMetadataThunk = createAsyncThunk(
  "file/saveFileMetadata",
  async (
    { originalName, fileKey, fileType, fileSize, tags },
    { rejectWithValue }
  ) => {
    try {
      const res = await API.post("file/save-metadata", {
        originalName,
        fileKey,
        fileType,
        fileSize,
        tags,
      });
      return res.data.file;
    } catch (error) {
      return rejectWithValue({
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
      });
    }
  }
);

export const fetchDownloadUrlThunk = createAsyncThunk(
  "file/fetchDownloadUrl",
  async (fileKey) => {
    try {
      const res = await API.get("/file/get-download-url", {
        params: { fileKey },
      });
      return res.data.url;
    } catch (error) {
      return rejectWithValue({
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
      });
    }
  }
);

// export const searchFilesThunk = createAsyncThunk(
//   "file/searchFiles",
//   async (query) => {
//     try {
//       const res = await API.get("/file/search", { params: { query } });
//       return res.data.files;
//     } catch (error) {
//       return rejectWithValue({
//         message: error.message,
//         code: error.code,
//         response: error.response?.data,
//         status: error.response?.status,
//       });
//     }
//   }
// );



// export const getAllFilesThunk = createAsyncThunk(
//   "file/getAllFiles",
//   async ({ page = 1, limit = 10 }, { rejectWithValues }) => {
//     try {
//       const { data } = await API.get(`/file?page=${page}&limit=${limit}`, {
//         withCredentials: true,
//       });
//       return data;
//     } catch (err) {
//       return rejectWithValues(
//         err.response?.data?.message || "Failed to fetch notifications"
//       );
//     }
//   }
// );



export const searchFilesThunk = createAsyncThunk(
  "file/searchFiles",
  async ({ query, page = 1, limit = 12 }, { rejectWithValue }) => {
    try {
      const { data } = await API.get("/file/search", {
        params: { query, page, limit },
      });
      return { ...data, query };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: "Search failed" }
      );
    }
  }
);

export const getAllFilesThunk = createAsyncThunk(
  "file/getAllFiles",
  async ({ page = 1, limit = 12 }, { rejectWithValue }) => {
    try {
      const { data } = await API.get("/file", {
        params: { page, limit },
        withCredentials: true,
      });
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch files"
      );
    }
  }
);