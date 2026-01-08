/**
 * Alert Component
 * Displays informational, warning, or error messages
 */

import {
  HiInformationCircle,
  HiCheckCircle,
  HiExclamation,
  HiXCircle,
  HiX,
} from "react-icons/hi";

/**
 * Alert variants configuration
 */
const variants = {
  info: {
    container: "bg-blue-50 border-blue-200",
    icon: "text-blue-500",
    title: "text-blue-800",
    message: "text-blue-700",
    Icon: HiInformationCircle,
  },
  success: {
    container: "bg-green-50 border-green-200",
    icon: "text-green-500",
    title: "text-green-800",
    message: "text-green-700",
    Icon: HiCheckCircle,
  },
  warning: {
    container: "bg-yellow-50 border-yellow-200",
    icon: "text-yellow-500",
    title: "text-yellow-800",
    message: "text-yellow-700",
    Icon: HiExclamation,
  },
  error: {
    container: "bg-red-50 border-red-200",
    icon: "text-red-500",
    title: "text-red-800",
    message: "text-red-700",
    Icon: HiXCircle,
  },
};

/**
 * Alert Component
 * @param {object} props - Component props
 * @param {string} props.variant - Alert type
 * @param {string} props.title - Alert title
 * @param {string|React.ReactNode} props.message - Alert message
 * @param {boolean} props.dismissible - Can be dismissed
 * @param {function} props.onDismiss - Dismiss handler
 * @param {string} props.className - Additional CSS classes
 */
const Alert = ({
  variant = "info",
  title,
  message,
  dismissible = false,
  onDismiss,
  className = "",
}) => {
  const config = variants[variant];
  const IconComponent = config.Icon;

  return (
    <div
      className={`
        flex items-start gap-3 p-4
        border rounded-lg
        ${config.container}
        ${className}
      `}
      role="alert"
    >
      {/* Icon */}
      <IconComponent className={`h-5 w-5 flex-shrink-0 ${config.icon}`} />

      {/* Content */}
      <div className="flex-1">
        {title && (
          <h4 className={`font-medium mb-1 ${config.title}`}>{title}</h4>
        )}
        <div className={config.message}>{message}</div>
      </div>

      {/* Dismiss button */}
      {dismissible && onDismiss && (
        <button
          onClick={onDismiss}
          className={`
            flex-shrink-0 p-1 rounded-lg
            hover:bg-black hover:bg-opacity-10
            transition-colors
            ${config.icon}
          `}
          aria-label="Dismiss"
        >
          <HiX className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default Alert;
