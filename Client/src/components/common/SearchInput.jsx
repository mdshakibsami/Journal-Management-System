/**
 * Search Input Component
 * Input field with search icon and optional clear button
 */

import { forwardRef } from "react";
import { HiSearch, HiX } from "react-icons/hi";

/**
 * SearchInput Component
 * @param {object} props - Component props
 * @param {string} props.value - Input value
 * @param {function} props.onChange - Change handler
 * @param {function} props.onClear - Clear button handler
 * @param {function} props.onSubmit - Submit handler (Enter key)
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.className - Additional CSS classes
 */
const SearchInput = forwardRef(
  (
    {
      value = "",
      onChange,
      onClear,
      onSubmit,
      placeholder = "Search...",
      className = "",
      ...props
    },
    ref
  ) => {
    // Handle key press (Enter to submit)
    const handleKeyDown = (e) => {
      if (e.key === "Enter" && onSubmit) {
        e.preventDefault();
        onSubmit(value);
      }
    };

    return (
      <div className={`relative ${className}`}>
        {/* Search icon */}
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <HiSearch className="h-5 w-5 text-gray-400" />
        </div>

        {/* Input */}
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`
          w-full pl-10 pr-10 py-2
          border border-gray-300 rounded-lg
          text-gray-900 placeholder-gray-400
          transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
          hover:border-gray-400
        `}
          {...props}
        />

        {/* Clear button */}
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <HiX className="h-5 w-5" />
          </button>
        )}
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";

export default SearchInput;
