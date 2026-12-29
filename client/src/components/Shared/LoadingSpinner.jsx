import { FaSpinner } from "react-icons/fa";

const LoadingSpinner = ({ size = "md", color = "navy", fullHeight = true }) => {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-7 w-7",
    lg: "h-10 w-10",
  };

  const colorClasses = {
    navy: "text-navy",
    green: "text-navy",
    blue: "text-navy",
    red: "text-burgundy",
    gray: "text-muted",
  };

  const containerClass = fullHeight
    ? "flex h-64 items-center justify-center"
    : "flex items-center justify-center";

  return (
    <div className={containerClass}>
      <FaSpinner
        className={`${sizeClasses[size]} ${colorClasses[color] || "text-navy"} animate-spin`}
      />
    </div>
  );
};

export default LoadingSpinner;
