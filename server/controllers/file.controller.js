import { bucket } from "../config/firebase.js";
import { v4 as uuidv4 } from "uuid";
import File from "../models/file.model.js";
import Request from "../models/request.model.js";

export const getUploadUrl = async (req, res) => {
  try {
    const { fileName, fileType } = req.body;
    if (!fileName || !fileType) {
      return res
        .status(400)
        .json({ success: false, message: "fileName and fileType is required" });
    }

    const fileKey = `uploads/${Date.now()}-${uuidv4()}-${fileName}`;

    const file = bucket.file(fileKey);
    const [uploadUrl] = await file.getSignedUrl({
      version: "v4",
      action: "write",
      expires: Date.now() + 5 * 60 * 1000,
      contentType: fileType,
    });

    res.json({ uploadUrl, fileKey });
  } catch (error) {
    console.error("Upload URL error:", error);
    res.status(500).json({ message: "Failed to generate upload URL" });
  }
};

export const saveMetadata = async (req, res) => {
  try {
    const { fileKey, originalName, fileSize, fileType, tags } = req.body;
    if (!fileKey) return res.status(400).json({ message: "fileKey required" });

    const fileDoc = {
      originalName,
      fileKey,
      fileSize,
      fileType,
      uploadedBy: req.user?._id,
      tags,
      createdAt: new Date(),
    };

    const data = await File.create(fileDoc);
    
    const fileObject = data.toObject();
    
    fileObject.uploadedBy = {
      username: req.user?.username,
      email: req.user?.email,
    };

    res.json({ success: true, file: fileObject });
  } catch (error) {
    console.error("Save metadata error:", error);
    res.status(500).json({ message: "Failed to save metadata" });
  }
};

export const getDownloadUrl = async (req, res) => {
  try {
    const { fileKey } = req.query;
    if (!fileKey) return res.status(400).json({ message: "fileKey required" });

    const file = bucket.file(fileKey);
    const [downloadUrl] = await file.getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + 5 * 60 * 1000, // 5 min
    });

    res.json({ url: downloadUrl });
  } catch (error) {
    console.error("Download URL error:", error);
    res.status(500).json({ message: "Failed to generate download URL" });
  }
};

// export const searchFiles = async (req, res) => {
//   try {
//     const { query } = req.query;
//     if (!query || query.trim() === "") {
//       return res.json({ files: [] });
//     }

//     const searchRegex = new RegExp(query, "i");

//     const files = await File.find({
//       $or: [
//         { originalName: searchRegex },
//         { fileType: searchRegex },
//         { tags: searchRegex },
//       ],
//     }).populate("uploadedBy", "username email");

//     res.json({ files });
//   } catch (error) {
//     console.error("Search error:", error);
//     res.status(500).json({ message: "Error searching files" });
//   }
// };

// export const getAllFiles = async (req, res) => {
//   try {
//     const { page = 1, limit = 10 } = req.query;
//     const skip = (page - 1) * limit;

//     const files = await File.find({})
//       .populate("uploadedBy", "username email")
//       .sort({ createdAt: -1 })
//       .skip(skip)
//       .limit(parseInt(limit));

//     const total = await File.countDocuments({});

//     res.status(200).json({
//       success: true,
//       data: files,
//       pagination: {
//         total,
//         page: parseInt(page),
//         limit: parseInt(limit),
//         hasMore: skip + files.length < total,
//       },
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// controllers/file.controller.js


export const getAllFiles = async (req, res) => {
  try {
    const page = parseInt(req.query.page ?? "1", 10);
    const limit = parseInt(req.query.limit ?? "12", 10);
    const skip = (page - 1) * limit;

    const [files, total] = await Promise.all([
      File.find({})
        .populate("uploadedBy", "username email")
        .sort({ uploadedAt: -1 })
        .skip(skip)
        .limit(limit),
      File.countDocuments({}),
    ]);

    res.status(200).json({
      success: true,
      data: files,
      pagination: {
        total,
        page,
        limit,
        hasMore: skip + files.length < total,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const searchFiles = async (req, res) => {
  try {
    const { query } = req.query;
    const page = parseInt(req.query.page ?? "1", 10);
    const limit = parseInt(req.query.limit ?? "12", 10);

    if (!query || !query.trim()) {
      return res.json({
        files: [],
        pagination: { total: 0, page, limit, hasMore: false },
      });
    }

    const searchRegex = new RegExp(query, "i");
    const filter = {
      $or: [
        { originalName: searchRegex },
        { fileType: searchRegex },
        { tags: searchRegex },
      ],
    };

    const skip = (page - 1) * limit;

    const [files, total] = await Promise.all([
      File.find(filter)
        .populate("uploadedBy", "username email")
        .sort({ uploadedAt: -1 })
        .skip(skip)
        .limit(limit),
      File.countDocuments(filter),
    ]);

    res.json({
      files,
      pagination: { total, page, limit, hasMore: skip + files.length < total },
    });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ message: "Error searching files" });
  }
};