import { getApiErrorMessage } from "../../utils/apiResponse.js";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaFileAlt } from "react-icons/fa";
import { getAcceptedArticles } from "../../api/admin.api";
import AcceptedArticlesList from "../../components/Dashboard/AcceptedArticles/AcceptedArticlesList";
import AlertModal from "../../components/Shared/AlertModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import EmptyState from "../../components/Shared/EmptyState";
import { useAlert } from "../../hooks/useModals";

export default function AcceptedArticles() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);
  const { alertState, showAlert, closeAlert } = useAlert();

  useEffect(() => {
    let isMounted = true;

    const fetchArticles = async () => {
      setLoading(true);
      try {
        const response = await getAcceptedArticles();

        if (isMounted) {
          const articlesData =
            response.data?.data?.articles || response.data?.data || [];
          setArticles(articlesData);
        }
      } catch (error) {
        if (isMounted) {
          if (
            error.response?.status === 401 ||
            error.response?.status === 403
          ) {
            navigate("/auth/login");
            return;
          }
          showAlert({
            type: "error",
            title: "Failed to Load Articles",
            message:
              getApiErrorMessage(error, "Could not fetch accepted articles"),
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchArticles();
    return () => {
      isMounted = false;
    };
  }, [refresh, navigate, showAlert]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!articles || articles.length === 0) {
    return (
      <EmptyState
        icon={FaFileAlt}
        title="No Accepted Articles"
        description="No articles have been accepted yet"
      />
    );
  }

  return (
    <>
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">Accepted Articles</h1>
          <div className="text-sm text-muted">
            Total: <span className="font-semibold">{articles.length}</span>
          </div>
        </div>

        <AcceptedArticlesList
          articles={articles}
          refresh={() => setRefresh(!refresh)}
        />
      </div>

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
