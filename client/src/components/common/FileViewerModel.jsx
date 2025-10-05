import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useDispatch } from "react-redux";
import { fetchDownloadUrlThunk } from "@/store/thunks/file.thunk.js";
import toast from "react-hot-toast";
import { Loader2, X, Download } from "lucide-react";

const getFileExtension = (filename) => {
  return filename.split(".").pop().toLowerCase();
};

const FileContent = ({ file, viewUrl }) => {
  const extension = getFileExtension(file.originalName);
  const [iframeLoading, setIframeLoading] = useState(true);

  if (!viewUrl) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>Loading file preview...</p>
      </div>
    );
  }

  if (["png", "jpg", "jpeg", "gif", "webp"].includes(extension)) {
    return (
      <div className="flex justify-center items-center h-full">
        <img
          src={viewUrl}
          alt={file.originalName}
          className="max-w-full max-h-[80vh] object-contain"
        />
      </div>
    );
  }

  if (["txt"].includes(extension)) {
    return (
      <iframe
        src={viewUrl}
        title={file.originalName}
        className="w-full h-full bg-gray-50 p-4 font-mono text-sm overflow-auto"
        frameBorder="0"
      >
        <p>Your browser does not support iframes, please download the file.</p>
      </iframe>
    );
  }

  if (extension === "pdf") {
    return (
      <iframe
        src={viewUrl}
        title={file.originalName}
        className="w-full h-full"
        frameBorder="0"
      >
        <p>Your browser does not support iframes, please download the file.</p>
      </iframe>
    );
  }

  const [textContent, setTextContent] = useState(null);
  const [contentLoading, setContentLoading] = useState(false);

  useEffect(() => {
    if (viewUrl && extension === "csv" && !textContent) {
      setContentLoading(true);
      fetch(viewUrl)
        .then((res) => res.text())
        .then((rawText) => {
          setTextContent(rawText);
        })
        .catch((error) => {
          console.error("Failed to fetch text content:", error);
        })
        .finally(() => {
          setContentLoading(false);
        });
    }
    return () => {
      setTextContent(null);
    };
  }, [viewUrl, extension]);

  if (extension === "csv") {
    if (contentLoading || !textContent) {
      return (
        <div className="p-8 text-center text-gray-500">Loading CSV data...</div>
      );
    }

    const parseCSV = (text) => {
      const lines = text.split("\n").filter((line) => line.trim() !== "");
      return lines.map((line) => line.split(",")); // Simple comma split
    };
    const data = parseCSV(textContent);

    return (
      <div className="p-4 overflow-auto max-h-full">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            {data[0] && (
              <tr>
                {data[0].map((header, index) => (
                  <th
                    key={index}
                    className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.slice(1).map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (["doc", "docx", "ppt", "pptx"].includes(extension)) {
    const viewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(
      viewUrl
    )}&embedded=true`;

    return (
      <div className="relative w-full h-full flex justify-center items-center">
        {iframeLoading && (
          <div className="absolute inset-0 z-10 bg-white/70 flex flex-col justify-center items-center">
            <Loader2 size={36} className="animate-spin text-blue-500" />
            <span className="mt-2 text-gray-600">Preparing preview...</span>
          </div>
        )}

        <iframe
          src={viewerUrl}
          title={file.originalName}
          className="w-full h-full"
          frameBorder="0"
          allowFullScreen={true}
          style={{ visibility: iframeLoading ? "hidden" : "visible" }}
          onLoad={() => setIframeLoading(false)}
        >
          <p>Content preview is not available. Please download the file.</p>
        </iframe>
      </div>
    );
  }

  return (
    <div className="p-8 text-center">
      <p className="text-xl font-semibold">Preview Not Available</p>
      <p className="text-gray-500">
        This file type ({extension.toUpperCase()}) cannot be displayed in the
        viewer.
      </p>
    </div>
  );
};

const FileViewerModal = ({ file, onClose }) => {
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUrl = async () => {
      setLoading(true);
      try {
        const data = await dispatch(fetchDownloadUrlThunk(file.fileKey));
        if (data.payload) {
          setDownloadUrl(data.payload);
        } else {
          toast.error("Failed to retrieve file download link.");
          onClose();
        }
      } catch (error) {
        toast.error("Something went wrong. Please try again.");
        console.error("Failed to fetch file:", error);
        onClose();
      } finally {
        setLoading(false);
      }
    };

    fetchUrl();
  }, [file.fileKey, dispatch, onClose]);

  const handleDownload = () => {
    if (!downloadUrl) {
      toast.error("File URL not yet available. Please wait.");
      return;
    }

    const filename = file.originalName || "downloaded_file";

    fetch(downloadUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.blob();
      })
      .then((blob) => {
        const mimeType =
          blob.type ||
          (filename.toLowerCase().endsWith(".pdf")
            ? "application/pdf"
            : "application/octet-stream");
        const finalBlob = new Blob([blob], { type: mimeType });
        const url = window.URL.createObjectURL(finalBlob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        link.style.cssText =
          "visibility:hidden; opacity:0; pointer-events:none;";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.success(`Starting download for ${filename}`);
      })
      .catch((error) => {
        console.error("Download failed:", error);
        toast.error("Download failed due to a network or fetch error.");
      });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-70 flex justify-center items-center">
      <div
        className="bg-white w-screen h-screen flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-bold truncate">{file.originalName}</h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900"
          >
            <X />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex justify-center items-center">
            <Loader2 size={36} className="animate-spin" />
          </div>
        ) : (
          <div className="flex-1 overflow-auto">
            <FileContent file={file} viewUrl={downloadUrl} />
          </div>
        )}

        <div className="p-4 flex justify-end">
          <Button
            onClick={handleDownload}
            disabled={!downloadUrl || loading}
            className="flex-1 py-4 rounded-lg font-semibold shadow-md text-white cursor-pointer disabled:opacity-50"
          >
            <Download />
            Download
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FileViewerModal;
