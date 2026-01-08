/**
 * Empty State Component
 * Shows when no data is available
 */

import { HiInbox } from "react-icons/hi";
import Button from "./Button";

/**
 * EmptyState Component
 * @param {object} props - Component props
 * @param {string} props.title - Empty state title
 * @param {string} props.description - Description text
 * @param {React.ReactNode} props.icon - Custom icon
 * @param {string} props.actionLabel - Button label
 * @param {function} props.onAction - Button click handler
 * @param {string} props.className - Additional CSS classes
 */
const EmptyState = ({
  title = "No data found",
  description = "There is nothing to display at the moment.",
  icon: Icon = HiInbox,
  actionLabel,
  onAction,
  className = "",
}) => {
  return (
    <div
      className={`
        flex flex-col items-center justify-center
        py-12 px-4 text-center
        ${className}
      `}
    >
      {/* Icon */}
      <div className="w-16 h-16 mb-4 text-gray-300">
        <Icon className="w-full h-full" />
      </div>

      {/* Title */}
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>

      {/* Description */}
      <p className="text-gray-500 max-w-sm mb-6">{description}</p>

      {/* Action Button */}
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
