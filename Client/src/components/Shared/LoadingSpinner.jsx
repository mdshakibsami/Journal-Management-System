import { FaSpinner } from "react-icons/fa";

const LoadingSpinner = ({ 
  size = "md", 
  color = "green",
  fullHeight = true 
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "text-4xl"
  };

  const colorClasses = {
    green: "text-green-600",
    blue: "text-blue-600",
    red: "text-red-600",
    gray: "text-gray-600"
  };

  const containerClass = fullHeight 
    ? "flex items-center justify-center h-64"
    : "flex items-center justify-center";

  return (
    <div className={containerClass}>
      <FaSpinner className={`${sizeClasses[size]} ${colorClasses[color]} animate-spin`} />
    </div>
  );
};

export default LoadingSpinner;
