import React from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle } from "react-icons/fa";
import BaseModal from "./BaseModal";

const AlertModal = ({
  isOpen,
  onClose,
  type = "success",
  title,
  message,
}) => {
  const typeConfig = {
    success: {
      icon: FaCheckCircle,
      iconColor: "text-green-600",
      headerBg: "bg-green-50",
      borderColor: "border-green-200",
      buttonBg: "bg-green-600 hover:bg-green-700",
    },
    error: {
      icon: FaExclamationCircle,
      iconColor: "text-red-600",
      headerBg: "bg-red-50",
      borderColor: "border-red-200",
      buttonBg: "bg-red-600 hover:bg-red-700",
    },
    info: {
      icon: FaInfoCircle,
      iconColor: "text-blue-600",
      headerBg: "bg-blue-50",
      borderColor: "border-blue-200",
      buttonBg: "bg-blue-600 hover:bg-blue-700",
    },
    warning: {
      icon: FaExclamationCircle,
      iconColor: "text-orange-600",
      headerBg: "bg-orange-50",
      borderColor: "border-orange-200",
      buttonBg: "bg-orange-600 hover:bg-orange-700",
    },
  };

  const config = typeConfig[type] || typeConfig.success;
  const Icon = config.icon;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={Icon}
      size="md"
      headerClassName={`${config.headerBg} ${config.borderColor}`}
      footer={
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className={`px-6 py-2 ${config.buttonBg} text-white rounded-lg font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`}
          >
            OK
          </button>
        </div>
      }
    >
      <p className="text-gray-700 text-sm leading-relaxed">{message}</p>
    </BaseModal>
  );
};

export default AlertModal;
