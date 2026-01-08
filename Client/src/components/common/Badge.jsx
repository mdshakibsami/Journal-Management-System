/**
 * Badge Component
 * Displays status or category labels
 */

/**
 * Badge variants configuration
 */
const variants = {
  default: "bg-gray-100 text-gray-800",
  primary: "bg-blue-100 text-blue-800",
  success: "bg-green-100 text-green-800",
  warning: "bg-yellow-100 text-yellow-800",
  danger: "bg-red-100 text-red-800",
  info: "bg-cyan-100 text-cyan-800",
  purple: "bg-purple-100 text-purple-800",
};

/**
 * Badge sizes configuration
 */
const sizes = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
  lg: "px-3 py-1.5 text-base",
};

/**
 * Badge Component
 * @param {object} props - Component props
 * @param {string} props.variant - Badge color variant
 * @param {string} props.size - Badge size
 * @param {React.ReactNode} props.children - Badge content
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.rounded - Use pill shape
 */
const Badge = ({
  variant = "default",
  size = "md",
  children,
  className = "",
  rounded = false,
}) => {
  return (
    <span
      className={`
        inline-flex items-center font-medium
        ${rounded ? "rounded-full" : "rounded"}
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
};

export default Badge;
