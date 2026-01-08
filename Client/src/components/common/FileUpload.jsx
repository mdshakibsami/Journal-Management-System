/**
 * File Upload Component
 * Handles file input with drag and drop support
 */

import { useState, useRef, forwardRef } from "react";
import { HiUpload, HiDocument, HiX } from "react-icons/hi";

/**
 * FileUpload Component
 * @param {object} props - Component props
 * @param {function} props.onChange - Change handler (receives File or File[])
 * @param {string} props.accept - Accepted file types (e.g., ".pdf,.doc")
 * @param {boolean} props.multiple - Allow multiple files
 * @param {number} props.maxSize - Max file size in bytes
 * @param {string} props.label - Upload area label
 * @param {string} props.error - Error message
 * @param {string} props.helperText - Helper text
 * @param {string} props.className - Additional CSS classes
 */
const FileUpload = forwardRef(
  (
    {
      onChange,
      accept = "*",
      multiple = false,
      maxSize = 10 * 1024 * 1024, // 10MB default
      label = "Upload files",
      error,
      helperText,
      className = "",
    },
    ref
  ) => {
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState([]);
    const inputRef = useRef(null);

    // Validate file size
    const validateFile = (file) => {
      if (file.size > maxSize) {
        return `File "${file.name}" exceeds maximum size of ${formatFileSize(
          maxSize
        )}`;
      }
      return null;
    };

    // Format file size
    const formatFileSize = (bytes) => {
      if (bytes === 0) return "0 Bytes";
      const k = 1024;
      const sizes = ["Bytes", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    // Handle file selection
    const handleFiles = (fileList) => {
      const newFiles = Array.from(fileList);
      const validFiles = [];
      const errors = [];

      newFiles.forEach((file) => {
        const error = validateFile(file);
        if (error) {
          errors.push(error);
        } else {
          validFiles.push(file);
        }
      });

      if (errors.length > 0) {
        console.error("File validation errors:", errors);
        // You could show these errors via toast or state
      }

      if (validFiles.length > 0) {
        const updatedFiles = multiple ? [...files, ...validFiles] : validFiles;
        setFiles(updatedFiles);
        onChange && onChange(multiple ? updatedFiles : validFiles[0]);
      }
    };

    // Handle drag events
    const handleDragOver = (e) => {
      e.preventDefault();
      setIsDragging(true);
    };

    const handleDragLeave = (e) => {
      e.preventDefault();
      setIsDragging(false);
    };

    const handleDrop = (e) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    };

    // Handle input change
    const handleChange = (e) => {
      handleFiles(e.target.files);
    };

    // Remove file
    const removeFile = (index) => {
      const newFiles = files.filter((_, i) => i !== index);
      setFiles(newFiles);
      onChange && onChange(multiple ? newFiles : null);
    };

    // Trigger file input click
    const openFileDialog = () => {
      inputRef.current?.click();
    };

    return (
      <div className={`mb-4 ${className}`}>
        {/* Drop zone */}
        <div
          onClick={openFileDialog}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
          relative cursor-pointer
          border-2 border-dashed rounded-lg
          p-6 text-center
          transition-colors duration-200
          ${
            isDragging
              ? "border-blue-500 bg-blue-50"
              : error
              ? "border-red-300 hover:border-red-400"
              : "border-gray-300 hover:border-gray-400"
          }
        `}
        >
          <input
            ref={(node) => {
              inputRef.current = node;
              if (typeof ref === "function") ref(node);
              else if (ref) ref.current = node;
            }}
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleChange}
            className="hidden"
          />

          <HiUpload className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm font-medium text-gray-700">{label}</p>
          <p className="mt-1 text-xs text-gray-500">
            Drag and drop or click to browse
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Max size: {formatFileSize(maxSize)}
          </p>
        </div>

        {/* Error message */}
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}

        {/* Helper text */}
        {helperText && !error && (
          <p className="mt-1 text-sm text-gray-500">{helperText}</p>
        )}

        {/* File list */}
        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <HiDocument className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  <span className="text-sm text-gray-700 truncate">
                    {file.name}
                  </span>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    ({formatFileSize(file.size)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(index);
                  }}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  aria-label="Remove file"
                >
                  <HiX className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
);

FileUpload.displayName = "FileUpload";

export default FileUpload;
