import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { FaSpinner, FaUser } from "react-icons/fa";
import { IoNewspaperOutline } from "react-icons/io5";
import { getLatestArticlesForHome } from "../../api/article.api";

export default function LatestArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLatestArticles = async () => {
      try {
        setLoading(true);
        const response = await getLatestArticlesForHome();
        setArticles(response.data.data || []);
      } catch (err) {
        console.error("Failed to fetch latest articles:", err);
        setError("Failed to load articles");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestArticles();
  }, []);

  if (loading) {
    return (
      <section id="articles" className="py-16 bg-white">
        <div className="max-w-11/12 mx-auto px-4 text-center">
          <FaSpinner className="text-4xl text-green-600 animate-spin mx-auto" />
        </div>
      </section>
    );
  }

  if (error || articles.length === 0) {
    return null;
  }

  // Helper function to get author names
  const getAuthorNames = (authors) => {
    if (!authors || authors.length === 0) return "Unknown Author";
    return authors
      .map((author) => author.userId?.name || author.name || "Unknown")
      .join(", ");
  };

  return (
    <section id="articles" className="py-16 bg-white">
      <div className="max-w-11/12 mx-auto px-4">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Latest Published Articles
        </h2>
        <p className="text-gray-600 mb-12">
          Discover cutting-edge research from our peer-reviewed journals
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          {articles.map((article) => (
            <article
              key={article._id}
              className="bg-gray-50 rounded-lg shadow hover:shadow-lg transition p-6 border-l-4 border-green-600"
            >
              <div className="flex gap-3 items-start mb-3">
                <IoNewspaperOutline className="text-green-600 text-xl flex-shrink-0 mt-1" />
                <h3 className="text-xl font-semibold text-gray-900 hover:text-green-600 line-clamp-2">
                  {article.title}
                </h3>
              </div>

              <p className="text-sm text-gray-600 mb-3 flex items-center gap-2">
                <FaUser className="text-gray-400" />
                <span className="line-clamp-1">
                  {getAuthorNames(article.authors)}
                </span>
              </p>

              {article.issue && (
                <div className="flex gap-4 text-sm text-gray-500 mb-4">
                  <span className="font-medium">
                    Vol. {article.issue.volume}, Issue {article.issue.number}
                  </span>
                  <span>{article.issue.year}</span>
                </div>
              )}

              <p className="text-gray-700 mb-4 line-clamp-2">
                {article.abstract}
              </p>

              {article.issue && (
                <Link
                  to={`/archives/${article.issue.volume}/${article.issue.number}/${article._id}`}
                  className="text-green-600 font-medium hover:text-green-700 transition flex items-center gap-2"
                >
                  Read Article{" "}
                  <span className="mt-1">
                    <FiArrowRight />
                  </span>
                </Link>
              )}
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/archives"
            className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition inline-block"
          >
            View All Articles
          </Link>
        </div>
      </div>
    </section>
  );
}
