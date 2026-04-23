import React from "react";
import { FaTimes } from "react-icons/fa";

const sizeClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
  xxl: "max-w-4xl",
};

const BaseModal = ({
  isOpen,
  onClose,
  title,
  icon: Icon,
  size = "lg",
  children,
  footer,
  showClose = true,
  headerClassName = "",
  bodyClassName = "",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20">
      <div
        className={`bg-white rounded-xl shadow-xl border border-gray-200 w-full ${sizeClasses[size] || sizeClasses.lg} max-h-[90vh] overflow-hidden flex flex-col`}
      >
        {/* Header */}
        <div
          className={`bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between ${headerClassName}`}
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon className="w-5 h-5 text-green-600" />}
            <h2 className="text-xl font-semibold ibm-plex-sans text-gray-900">{title}</h2>
          </div>
          {showClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <FaTimes className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className={`p-6 overflow-y-auto flex-1 ${bodyClassName}`}>
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default BaseModal;
