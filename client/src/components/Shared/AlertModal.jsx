import {
  FaCheckCircle,
  FaExclamationCircle,
  FaInfoCircle,
} from "react-icons/fa";
import BaseModal from "./BaseModal";

const AlertModal = ({ isOpen, onClose, type = "success", title, message }) => {
  const typeConfig = {
    success: {
      icon: FaCheckCircle,
      iconColor: "text-success",
      headerBg: "bg-success-soft",
      borderColor: "border-success-line",
      buttonBg: "bg-navy hover:bg-navy-hover",
    },
    error: {
      icon: FaExclamationCircle,
      iconColor: "text-burgundy",
      headerBg: "bg-burgundy-soft",
      borderColor: "border-burgundy-line",
      buttonBg: "bg-burgundy hover:bg-burgundy-hover",
    },
    info: {
      icon: FaInfoCircle,
      iconColor: "text-info",
      headerBg: "bg-info-soft",
      borderColor: "border-info-line",
      buttonBg: "bg-navy hover:bg-navy-hover",
    },
    warning: {
      icon: FaExclamationCircle,
      iconColor: "text-warning",
      headerBg: "bg-warning-soft",
      borderColor: "border-warning-line",
      buttonBg: "bg-navy hover:bg-navy-hover",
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
            className={`rounded-md px-6 py-2 text-sm font-semibold text-white transition ${config.buttonBg}`}
          >
            OK
          </button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-ink/85">{message}</p>
    </BaseModal>
  );
};

export default AlertModal;
