import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaFileAlt,
  FaSpinner,
  FaEye,
  FaDownload,
  FaCheckCircle,
  FaSearch,
} from "react-icons/fa";
import Swal from "sweetalert2";
import { getAcceptedArticles } from "../../api/admin.api";
import AcceptedArticlesList from "../../components/Dashboard/AcceptedArticles/AcceptedArticlesList";

export default function AcceptedArticles() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchArticles = async () => {
      setLoading(true);
      try {
        const response = await getAcceptedArticles();
        console.log(response, "accepted articles");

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
          Swal.fire({
            icon: "error",
            title: "Failed to Load Articles",
            text:
              error.response?.data?.message ||
              "Could not fetch accepted articles",
            customClass: {
              popup: "rounded-lg",
              title: "text-lg",
              htmlContainer: "text-sm",
            },
            didOpen: (popup) => {
              popup.style.padding = "1.5rem";
            },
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
  }, [refresh, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <FaSpinner className="w-8 h-8 text-green-600 animate-spin" />
      </div>
    );
  }

  if (!articles || articles.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200 m-6">
        <FaFileAlt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No Accepted Articles
        </h3>
        <p className="text-gray-500">No articles have been accepted yet</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Accepted Articles</h1>
        <div className="text-sm text-gray-600">
          Total: <span className="font-semibold">{articles.length}</span>
        </div>
      </div>

      <AcceptedArticlesList
        articles={articles}
        refresh={() => setRefresh(!refresh)}
      />
    </div>
  );
}
