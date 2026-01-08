/**
 * Avatar Component
 * Displays user profile image or initials
 */

import { getInitials } from "../../utils/helpers";

/**
 * Avatar sizes configuration
 */
const sizes = {
  xs: "h-6 w-6 text-xs",
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-lg",
  xl: "h-16 w-16 text-xl",
  "2xl": "h-20 w-20 text-2xl",
};

/**
 * Background colors for initials (deterministic based on name)
 */
const colors = [
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-teal-500",
  "bg-orange-500",
  "bg-red-500",
];

/**
 * Get deterministic color based on name
 */
const getColor = (name) => {
  if (!name) return colors[0];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

/**
 * Avatar Component
 * @param {object} props - Component props
 * @param {string} props.src - Image URL
 * @param {string} props.name - User name (for initials fallback)
 * @param {string} props.size - Avatar size
 * @param {string} props.className - Additional CSS classes
 */
const Avatar = ({ src, name = "", size = "md", className = "" }) => {
  const initials = getInitials(name);
  const bgColor = getColor(name);

  return (
    <div
      className={`
        inline-flex items-center justify-center
        rounded-full overflow-hidden
        ${sizes[size]}
        ${className}
      `}
    >
      {src ? (
        <img
          src={src}
          alt={name || "User avatar"}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Hide image on error, show initials instead
            e.target.style.display = "none";
          }}
        />
      ) : (
        <div
          className={`
            w-full h-full flex items-center justify-center
            ${bgColor} text-white font-medium
          `}
        >
          {initials}
        </div>
      )}
    </div>
  );
};

export default Avatar;
