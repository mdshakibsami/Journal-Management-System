import { getApiErrorMessage } from "../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaFilePdf, FaEye, FaTrashAlt, FaSpinner } from "react-icons/fa";
import BaseModal from "../../components/Shared/BaseModal";
import AlertModal from "../../components/Shared/AlertModal";
import ConfirmModal from "../../components/Shared/ConfirmModal";
import { useAlert, useConfirm } from "../../hooks/useModals";
import {
  getCallForPaperPdfList,
  getCallForPaperPdfUrl,
  deleteCallForPaperPdf,
} from "../../api/settings.api";
import { useAuth } from "../../hooks/useAuth";

export default function CallForPaperManager() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [loading, setLoading] = useState(true);
  const [cfpList, setCfpList] = useState([]);
  const [previewPdf, setPreviewPdf] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  const fetchList = useCallback(
    async (pageNumber = 1, limitNumber = 10, search = "") => {
      try {
        setLoading(true);
        const response = await getCallForPaperPdfList({
          page: pageNumber,
          limit: limitNumber,
          search,
        });
        const data = response.data.data || {};
        setCfpList(data.items || []);
        setPagination(data.pagination || { total: 0, pages: 1 });
      } catch (error) {
        showAlert({
          type: "error",
          title: "Error",
          message: getApiErrorMessage(error, "Failed to fetch PDF list"),
        });
      } finally {
        setLoading(false);
      }
    },
    [showAlert],
  );

  useEffect(() => {
    if (!isAdmin) {
      navigate("/dashboard");
      return;
    }
    fetchList(page, limit, appliedSearch);
  }, [appliedSearch, fetchList, isAdmin, limit, navigate, page]);

  const handleSearch = () => {
    setPage(1);
    setAppliedSearch(searchQuery);
    if (page === 1 && appliedSearch === searchQuery) {
      fetchList(1, limit, searchQuery);
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: "Delete PDF?",
      message: `Are you sure you want to delete "${item.originalName || "PDF"}"?`,
      confirmText: "Delete",
      confirmButtonColor: "bg-burgundy hover:bg-burgundy-hover",
      onConfirm: async () => {
        try {
          await deleteCallForPaperPdf(item._id);
          showAlert({
            type: "success",
            title: "Deleted",
            message: "PDF deleted successfully",
          });
          fetchList(page, limit, appliedSearch);
        } catch (error) {
          showAlert({
            type: "error",
            title: "Error",
            message: getApiErrorMessage(error, "Failed to delete PDF"),
          });
        }
      },
    });
  };

  return (
    <>
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-6">
          <FaFilePdf className="text-2xl text-navy" />
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">
            Call for Paper PDFs
          </h1>
        </div>

        <div className="mb-6 bg-white rounded-lg border border-hairline p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              placeholder="Search by file name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              className="flex-1 px-4 py-2.5 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent outline-none transition"
            />
            <button
              onClick={handleSearch}
              className="px-5 py-2.5 bg-navy hover:bg-navy-hover text-white rounded-md font-medium transition"
            >
              Search
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <FaSpinner className="text-3xl text-navy animate-spin" />
          </div>
        ) : cfpList.length === 0 ? (
          <div className="bg-white border border-hairline rounded-lg p-5 sm:p-6 text-muted">
            No Call for Paper PDFs found.
          </div>
        ) : (
          <div className="bg-white border border-hairline rounded-lg shadow-none overflow-hidden">
            <div className="divide-y divide-hairline">
              {cfpList
                .slice()
                .reverse()
                .map((item, index) => (
                  <div
                    key={item._id || `${item.path}-${index}`}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-navy truncate">
                        {item.originalName || `Call for Paper ${index + 1}`}
                      </p>
                      {item.uploadedAt && (
                        <p className="text-xs text-muted mt-1">
                          {new Date(item.uploadedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPreviewPdf(item)}
                        className="p-2 text-navy hover:bg-navy-soft rounded-md transition"
                        aria-label="Preview PDF"
                      >
                        <FaEye />
                      </button>
                      {isAdmin && item._id && (
                        <button
                          onClick={() => handleDelete(item)}
                          className="p-2 text-burgundy hover:bg-burgundy-soft rounded-md transition"
                          aria-label="Delete PDF"
                        >
                          <FaTrashAlt />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
            {pagination.pages > 1 && (
              <div className="flex flex-col md:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-hairline bg-paper">
                <div className="text-sm text-muted">
                  Page {page} of {pagination.pages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    className="px-3 py-2 rounded-md border border-line text-ink bg-white hover:bg-navy-soft disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() =>
                      setPage((p) => Math.min(p + 1, pagination.pages))
                    }
                    disabled={page === pagination.pages}
                    className="px-3 py-2 rounded-md border border-line text-ink bg-white hover:bg-navy-soft disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <BaseModal
        isOpen={!!previewPdf}
        onClose={() => setPreviewPdf(null)}
        title="Call for Paper"
        size="xxl"
        bodyClassName="p-0"
        footer={
          previewPdf?.path ? (
            <div className="flex justify-end gap-3">
              <a
                href={getCallForPaperPdfUrl(previewPdf.path)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-navy hover:bg-navy-hover text-white rounded-md font-medium transition"
              >
                Open in New Tab
              </a>
            </div>
          ) : null
        }
      >
        {previewPdf?.path ? (
          <iframe
            src={getCallForPaperPdfUrl(previewPdf.path)}
            title="Call for Paper Preview"
            className="w-full h-[75vh]"
          />
        ) : (
          <div className="p-5 sm:p-6 text-muted">No PDF selected</div>
        )}
      </BaseModal>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        confirmButtonColor={confirmState.confirmButtonColor}
      />

      <AlertModal
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />
    </>
  );
}
