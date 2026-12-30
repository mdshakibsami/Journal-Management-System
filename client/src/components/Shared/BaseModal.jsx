import { FaTimes } from "react-icons/fa";

const sizeClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
  xxl: "max-w-4xl",
};

const BaseModal = ({
  isOpen,
  onClose,
  title,
  icon: Icon,
  size = "lg",
  children,
  footer,
  showClose = true,
  headerClassName = "",
  bodyClassName = "",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/45 p-4 backdrop-blur-[2px]">
      <div
        className={`w-full ${sizeClasses[size] || sizeClasses.lg} flex max-h-[90vh] flex-col overflow-hidden rounded-lg border border-hairline bg-white shadow-none`}
        role="dialog"
        aria-modal="true"
      >
        <div
          className={`flex items-center justify-between border-b border-hairline bg-white px-6 py-4 ${headerClassName}`}
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon className="h-5 w-5 text-navy" />}
            <h2 className="font-serif text-xl font-semibold text-navy">{title}</h2>
          </div>
          {showClose && (
            <button
              onClick={onClose}
              className="rounded-md p-1 text-muted transition-colors hover:bg-paper hover:text-navy"
              aria-label="Close modal"
            >
              <FaTimes className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className={`flex-1 overflow-y-auto p-5 sm:p-6 ${bodyClassName}`}>
          {children}
        </div>

        {footer && (
          <div className="border-t border-hairline bg-paper px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default BaseModal;
