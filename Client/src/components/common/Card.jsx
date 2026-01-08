/**
 * Card Component
 * Reusable card container with optional header and footer
 */

/**
 * Card Component
 * @param {object} props - Component props
 * @param {React.ReactNode} props.children - Card content
 * @param {string} props.title - Card title
 * @param {React.ReactNode} props.headerAction - Action element in header
 * @param {React.ReactNode} props.footer - Footer content
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.noPadding - Remove content padding
 */
const Card = ({
  children,
  title,
  headerAction,
  footer,
  className = "",
  noPadding = false,
}) => {
  return (
    <div
      className={`
        bg-white rounded-lg shadow-sm border border-gray-200
        ${className}
      `}
    >
      {/* Card Header */}
      {(title || headerAction) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          {title && (
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          )}
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}

      {/* Card Content */}
      <div className={noPadding ? "" : "p-6"}>{children}</div>

      {/* Card Footer */}
      {footer && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
