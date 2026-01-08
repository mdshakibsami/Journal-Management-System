/**
 * Pagination Component
 * Handles page navigation for lists
 */

import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import Button from "./Button";

/**
 * Pagination Component
 * @param {object} props - Component props
 * @param {number} props.currentPage - Current page number (1-indexed)
 * @param {number} props.totalPages - Total number of pages
 * @param {function} props.onPageChange - Page change handler
 * @param {boolean} props.showPageNumbers - Show page number buttons
 * @param {number} props.maxVisiblePages - Max page buttons to show
 * @param {string} props.className - Additional CSS classes
 */
const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  showPageNumbers = true,
  maxVisiblePages = 5,
  className = "",
}) => {
  // Don't render if only one page
  if (totalPages <= 1) return null;

  /**
   * Calculate which page numbers to show
   */
  const getPageNumbers = () => {
    const pages = [];
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    // Adjust start if we're near the end
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();
  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav
      className={`flex items-center justify-between ${className}`}
      aria-label="Pagination"
    >
      {/* Previous button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={!hasPrevious}
        className="flex items-center gap-1"
      >
        <HiChevronLeft className="h-4 w-4" />
        Previous
      </Button>

      {/* Page numbers */}
      {showPageNumbers && (
        <div className="hidden sm:flex items-center gap-1">
          {/* First page if not visible */}
          {pageNumbers[0] > 1 && (
            <>
              <PageButton
                page={1}
                isActive={currentPage === 1}
                onClick={() => onPageChange(1)}
              />
              {pageNumbers[0] > 2 && (
                <span className="px-2 text-gray-500">...</span>
              )}
            </>
          )}

          {/* Visible page numbers */}
          {pageNumbers.map((page) => (
            <PageButton
              key={page}
              page={page}
              isActive={currentPage === page}
              onClick={() => onPageChange(page)}
            />
          ))}

          {/* Last page if not visible */}
          {pageNumbers[pageNumbers.length - 1] < totalPages && (
            <>
              {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                <span className="px-2 text-gray-500">...</span>
              )}
              <PageButton
                page={totalPages}
                isActive={currentPage === totalPages}
                onClick={() => onPageChange(totalPages)}
              />
            </>
          )}
        </div>
      )}

      {/* Page info for mobile */}
      <span className="sm:hidden text-sm text-gray-600">
        Page {currentPage} of {totalPages}
      </span>

      {/* Next button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!hasNext}
        className="flex items-center gap-1"
      >
        Next
        <HiChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  );
};

/**
 * Individual page button
 */
const PageButton = ({ page, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`
        min-w-[2.5rem] h-10 px-3
        text-sm font-medium rounded-lg
        transition-colors
        ${
          isActive
            ? "bg-blue-600 text-white"
            : "text-gray-700 hover:bg-gray-100"
        }
      `}
      aria-current={isActive ? "page" : undefined}
    >
      {page}
    </button>
  );
};

export default Pagination;
