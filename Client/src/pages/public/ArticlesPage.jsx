/**
 * Articles Page
 * Lists published articles with search and filtering
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { HiFilter, HiDownload } from "react-icons/hi";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
  SearchInput,
  Select,
  Pagination,
} from "../../components/common";
import { ROUTES, PAGINATION } from "../../utils/constants";
import { formatDate } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getPublishedArticles } from '../../services/articleService';

/**
 * ArticlesPage Component
 */
const ArticlesPage = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJournal, setSelectedJournal] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Mock journals for filter
  const journals = [
    { value: "", label: "All Journals" },
    { value: "1", label: "Journal of Computer Science" },
    { value: "2", label: "Journal of Environmental Studies" },
    { value: "3", label: "Journal of Medical Sciences" },
  ];

  // Fetch articles
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setIsLoading(true);
        // TODO: Replace with actual API call
        // const response = await getPublishedArticles({
        //   page: currentPage,
        //   limit: PAGINATION.DEFAULT_LIMIT,
        //   search: searchQuery,
        //   journalId: selectedJournal,
        // });
        // setArticles(response.data.articles);
        // setTotalPages(response.data.totalPages);

        // Mock data
        const mockArticles = [
          {
            _id: "1",
            title:
              "Machine Learning Applications in Medical Diagnosis: A Systematic Review",
            abstract:
              "This paper presents a comprehensive review of machine learning techniques applied to medical diagnosis, covering deep learning, ensemble methods, and their clinical applications...",
            authors: [
              { name: "Dr. John Smith" },
              { name: "Prof. Sarah Johnson" },
            ],
            journal: { name: "Journal of Medical Sciences" },
            publishedDate: "2026-01-05",
            doi: "10.1234/jms.2026.001",
            keywords: [
              "machine learning",
              "medical diagnosis",
              "deep learning",
            ],
            volume: 7,
            issue: 1,
            pages: "1-25",
          },
          {
            _id: "2",
            title:
              "Climate Change Impact on Agricultural Productivity in South Asia",
            abstract:
              "An analysis of climate change effects on crop yields and agricultural sustainability in South Asian countries, with projections for 2050...",
            authors: [{ name: "Prof. Michael Chen" }],
            journal: { name: "Journal of Environmental Studies" },
            publishedDate: "2025-12-15",
            doi: "10.1234/jes.2025.045",
            keywords: ["climate change", "agriculture", "South Asia"],
            volume: 3,
            issue: 4,
            pages: "156-178",
          },
          {
            _id: "3",
            title:
              "Advances in Quantum Computing: Current State and Future Prospects",
            abstract:
              "This survey covers recent developments in quantum computing hardware and algorithms, discussing challenges and potential breakthroughs...",
            authors: [{ name: "Dr. Alice Brown" }, { name: "Dr. Bob Wilson" }],
            journal: { name: "Journal of Computer Science" },
            publishedDate: "2025-11-20",
            doi: "10.1234/jcs.2025.089",
            keywords: ["quantum computing", "algorithms", "future technology"],
            volume: 5,
            issue: 2,
            pages: "45-72",
          },
        ];

        setArticles(mockArticles);
        setTotalPages(5);
      } catch (error) {
        console.error("Error fetching articles:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, [currentPage, searchQuery, selectedJournal]);

  // Handle search
  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Published Articles
        </h1>
        <p className="text-gray-600">
          Explore our collection of peer-reviewed research articles.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <SearchInput
            value={searchQuery}
            onChange={handleSearch}
            onClear={() => handleSearch("")}
            placeholder="Search by title, author, or keyword..."
            className="flex-1"
          />
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="sm:w-auto"
          >
            <HiFilter className="h-5 w-5 mr-2" />
            Filters
          </Button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <Card className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <Select
                label="Journal"
                options={journals}
                value={selectedJournal}
                onChange={(e) => {
                  setSelectedJournal(e.target.value);
                  setCurrentPage(1);
                }}
              />
              {/* Add more filters as needed */}
            </div>
          </Card>
        )}
      </div>

      {/* Articles List */}
      {isLoading ? (
        <div className="py-12">
          <Spinner size="lg" />
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          title="No articles found"
          description={
            searchQuery
              ? "No articles match your search criteria. Try different keywords."
              : "No published articles are available at the moment."
          }
        />
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <Card
              key={article._id}
              className="hover:shadow-md transition-shadow"
            >
              {/* Article Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm text-blue-600 font-medium mb-1">
                    {article.journal?.name} • Vol. {article.volume}, Issue{" "}
                    {article.issue}
                  </p>
                  <Link
                    to={`${ROUTES.ARTICLES}/${article._id}`}
                    className="text-xl font-semibold text-gray-900 hover:text-blue-600"
                  >
                    {article.title}
                  </Link>
                </div>
              </div>

              {/* Authors */}
              <p className="text-sm text-gray-600 mt-2">
                {article.authors?.map((a) => a.name).join(", ")}
              </p>

              {/* Abstract */}
              <p className="text-gray-600 mt-3 line-clamp-3">
                {article.abstract}
              </p>

              {/* Keywords */}
              <div className="flex flex-wrap gap-2 mt-3">
                {article.keywords?.slice(0, 5).map((keyword, index) => (
                  <Badge key={index} variant="default" size="sm">
                    {keyword}
                  </Badge>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>Published: {formatDate(article.publishedDate)}</span>
                  {article.doi && (
                    <span className="text-blue-600">DOI: {article.doi}</span>
                  )}
                  <span>Pages: {article.pages}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm">
                    <HiDownload className="h-4 w-4 mr-1" />
                    PDF
                  </Button>
                  <Link to={`${ROUTES.ARTICLES}/${article._id}`}>
                    <Button variant="primary" size="sm">
                      Read More
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && articles.length > 0 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default ArticlesPage;
