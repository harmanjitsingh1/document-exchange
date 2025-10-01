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
      uploadedBy: req.user._id,
      tags,
      createdAt: new Date(),
    };

    const data = await File.create(fileDoc);

    res.json({ success: true, file: data });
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

export const searchFiles = async (req, res) => {
  try {
    const { q } = req.query;
    const files = await File.find({ uploadedBy: req.user._id });

    res.json({ files });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ message: "Search failed" });
  }
};

export const getAllFiles = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const files = await File.findAll()
      .populate("uploadedBy")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    console.log(files);

    const total = await File.countDocuments(query);

    res.status(200).json({
      success: true,
      data: files,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: skip + files.length < total,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
