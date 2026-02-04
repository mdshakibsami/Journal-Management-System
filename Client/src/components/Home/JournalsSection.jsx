import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { FaBookAtlas } from "react-icons/fa6";
import { FaCalendarAlt, FaSpinner } from "react-icons/fa";
import { getLatestIssuesForHome } from "../../api/article.api";

export default function JournalsSection() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLatestIssues = async () => {
      try {
        setLoading(true);
        const response = await getLatestIssuesForHome();
        setIssues(response.data.data || []);
      } catch (err) {
        console.error("Failed to fetch latest issues:", err);
        setError("Failed to load issues");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestIssues();
  }, []);

  if (loading) {
    return (
      <section id="journals" className="py-16 bg-gray-50">
        <div className="max-w-11/12 mx-auto px-4 text-center">
          <FaSpinner className="text-4xl text-green-600 animate-spin mx-auto" />
        </div>
      </section>
    );
  }

  if (error || issues.length === 0) {
    return null;
  }

  return (
    <section id="journals" className="py-16 bg-gray-50">
      <div className="max-w-11/12 mx-auto px-4">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Latest Volumes
        </h2>
        <p className="text-gray-600 mb-12">
          Browse our recently published volumes and issues
        </p>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {issues.map((issue) => (
            <div
              key={issue._id}
              className="bg-white rounded-lg border-2 border-gray-200 p-6 hover:border-green-600 transition"
            >
              <div className="flex gap-4 items-start mb-4">
                <div className="w-16 h-20 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center shadow-md flex-shrink-0">
                  <FaBookAtlas className="text-white text-6xl" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Volume {issue.volume}, Issue {issue.number}
                  </h3>
                  <p className="text-gray-600 flex items-center gap-1 mt-1">
                    <FaCalendarAlt className="text-gray-400" />
                    {issue.year}
                  </p>
                </div>
              </div>

              {issue.description && (
                <p className="text-gray-700 mb-4 line-clamp-2">
                  {issue.description}
                </p>
              )}

              <Link
                to={`/archives/${issue.volume}/${issue.number}`}
                className="text-green-600 font-medium hover:text-green-700 transition flex items-center gap-2"
              >
                View Articles
                <span className="mt-1">
                  <FiArrowRight />
                </span>
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/archives"
            className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition inline-block"
          >
            View All Archives
          </Link>
        </div>
      </div>
    </section>
  );
}
