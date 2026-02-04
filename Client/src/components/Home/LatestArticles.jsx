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
      <section id="articles" className="py-12 md:py-16 bg-white">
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
    <section id="articles" className="py-12 md:py-16 bg-white">
      <div className="max-w-11/12 mx-auto px-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold ibm-plex-sans text-gray-900 mb-2 md:mb-4">
          Latest Published Articles
        </h2>
        <p className="text-sm md:text-base libre-baskerville text-gray-600 mb-8 md:mb-12">
          Discover cutting-edge research from our peer-reviewed journals
        </p>

        <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2">
          {articles.map((article) => (
            <article
              key={article._id}
              className="bg-gray-50 rounded-lg shadow hover:shadow-lg transition p-4 md:p-6 border-l-4 border-green-600"
            >
              <div className="flex gap-2 md:gap-3 items-start mb-3">
                <IoNewspaperOutline className="text-green-600 text-lg md:text-xl flex-shrink-0 mt-1" />
                <h3 className="text-base md:text-xl font-semibold ibm-plex-sans text-gray-900 hover:text-green-600 line-clamp-2">
                  {article.title}
                </h3>
              </div>

              <p className="text-xs md:text-sm text-gray-600 mb-3 flex items-center gap-2">
                <FaUser className="text-gray-400 flex-shrink-0" />
                <span className="line-clamp-1">
                  {getAuthorNames(article.authors)}
                </span>
              </p>

              {article.issue && (
                <div className="flex gap-2 md:gap-4 text-xs md:text-sm text-gray-500 mb-3 md:mb-4 flex-wrap">
                  <span className="font-medium">
                    Vol. {article.issue.volume}, Issue {article.issue.number}
                  </span>
                  <span>{article.issue.year}</span>
                </div>
              )}

              <p className="text-sm text-gray-700 mb-3 md:mb-4 line-clamp-2">
                {article.abstract}
              </p>

              {article.issue && (
                <Link
                  to={`/archives/${article.issue.volume}/${article.issue.number}/${article._id}`}
                  className="text-green-600 text-sm font-medium hover:text-green-700 transition flex items-center gap-2"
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

        <div className="mt-8 md:mt-12 text-center">
          <Link
            to="/archives"
            className="bg-green-600 text-white px-6 md:px-8 py-2 md:py-3 rounded-lg font-semibold hover:bg-green-700 transition inline-block text-sm md:text-base"
          >
            View All Articles
          </Link>
        </div>
      </div>
    </section>
  );
}
