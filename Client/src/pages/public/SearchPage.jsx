/**
 * Search Page
 * Advanced search across all content
 */

import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { HiSearch, HiDocumentText, HiBookOpen, HiUser } from "react-icons/hi";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
  Input,
  Select,
  Pagination,
} from "../../components/common";
import { ROUTES } from "../../utils/constants";
import { formatDate } from "../../utils/helpers";

/**
 * SearchPage Component
 */
const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Search form state
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [searchType, setSearchType] = useState(
    searchParams.get("type") || "all"
  );
  const [yearFrom, setYearFrom] = useState(searchParams.get("yearFrom") || "");
  const [yearTo, setYearTo] = useState(searchParams.get("yearTo") || "");

  const searchTypes = [
    { value: "all", label: "All Content" },
    { value: "articles", label: "Articles" },
    { value: "authors", label: "Authors" },
    { value: "journals", label: "Journals" },
  ];

  // Perform search
  const performSearch = async () => {
    if (!query.trim()) return;

    try {
      setIsLoading(true);

      // Update URL params
      const params = new URLSearchParams();
      params.set("q", query);
      if (searchType !== "all") params.set("type", searchType);
      if (yearFrom) params.set("yearFrom", yearFrom);
      if (yearTo) params.set("yearTo", yearTo);
      setSearchParams(params);

      // TODO: Replace with actual API call
      // const response = await searchArticles({ query, type: searchType, yearFrom, yearTo, page: currentPage });

      // Mock results
      await new Promise((resolve) => setTimeout(resolve, 500));

      const mockResults = [
        {
          _id: "1",
          type: "article",
          title: "Machine Learning Applications in Modern Computing",
          description:
            "This paper explores various applications of machine learning algorithms...",
          journal: "Journal of Computer Science",
          authors: ["Dr. John Smith", "Prof. Sarah Johnson"],
          date: "2025-12-01",
          doi: "10.1234/jcs.2025.001",
        },
        {
          _id: "2",
          type: "article",
          title: "Deep Learning for Natural Language Processing",
          description:
            "A comprehensive study of deep learning techniques applied to NLP tasks...",
          journal: "Journal of Computer Science",
          authors: ["Dr. Alice Brown"],
          date: "2025-10-15",
          doi: "10.1234/jcs.2025.042",
        },
        {
          _id: "3",
          type: "journal",
          title: "Journal of Computer Science",
          description:
            "Peer-reviewed journal covering all aspects of computer science...",
          articlesCount: 156,
          issn: "2789-1234",
        },
      ];

      setResults(
        mockResults.filter(
          (r) => searchType === "all" || r.type === searchType.slice(0, -1)
        )
      );
      setTotalResults(mockResults.length);
      setTotalPages(1);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle form submit
  const handleSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    performSearch();
  };

  // Search on URL change
  useEffect(() => {
    if (searchParams.get("q")) {
      performSearch();
    }
  }, [currentPage]);

  // Render result item based on type
  const renderResult = (result) => {
    if (result.type === "article") {
      return (
        <Card key={result._id} className="hover:shadow-md transition-shadow">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <HiDocumentText className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <Badge variant="primary" size="sm" className="mb-2">
                Article
              </Badge>
              <Link
                to={`${ROUTES.ARTICLES}/${result._id}`}
                className="text-lg font-semibold text-gray-900 hover:text-blue-600 block"
              >
                {result.title}
              </Link>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {result.description}
              </p>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span>{result.journal}</span>
                <span>{result.authors?.join(", ")}</span>
                <span>{formatDate(result.date)}</span>
              </div>
            </div>
          </div>
        </Card>
      );
    }

    if (result.type === "journal") {
      return (
        <Card key={result._id} className="hover:shadow-md transition-shadow">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <HiBookOpen className="h-5 w-5 text-purple-600" />
            </div>
            <div className="flex-1">
              <Badge variant="purple" size="sm" className="mb-2">
                Journal
              </Badge>
              <Link
                to={`${ROUTES.JOURNALS}/${result._id}`}
                className="text-lg font-semibold text-gray-900 hover:text-blue-600 block"
              >
                {result.title}
              </Link>
              <p className="text-sm text-gray-600 mt-1">{result.description}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span>{result.articlesCount} articles</span>
                <span>ISSN: {result.issn}</span>
              </div>
            </div>
          </div>
        </Card>
      );
    }

    return null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Search</h1>
        <p className="text-gray-600">
          Search across articles, journals, and authors.
        </p>
      </div>

      {/* Search Form */}
      <Card className="mb-6">
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Enter keywords, title, author..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="mb-0"
              />
            </div>
            <Select
              options={searchTypes}
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
              className="md:w-48 mb-0"
            />
            <Button type="submit" variant="primary" isLoading={isLoading}>
              <HiSearch className="h-5 w-5 mr-2" />
              Search
            </Button>
          </div>

          {/* Advanced Filters */}
          <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
            <Input
              label="Year From"
              type="number"
              placeholder="e.g., 2020"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
              min="2000"
              max={new Date().getFullYear()}
            />
            <Input
              label="Year To"
              type="number"
              placeholder="e.g., 2025"
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
              min="2000"
              max={new Date().getFullYear()}
            />
          </div>
        </form>
      </Card>

      {/* Results */}
      {isLoading ? (
        <div className="py-12">
          <Spinner size="lg" />
        </div>
      ) : results.length === 0 ? (
        query ? (
          <EmptyState
            icon={HiSearch}
            title="No results found"
            description={`No results found for "${query}". Try different keywords or filters.`}
          />
        ) : (
          <Card className="text-center py-12">
            <HiSearch className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Start Searching
            </h3>
            <p className="text-gray-500">
              Enter keywords above to search for articles, journals, and more.
            </p>
          </Card>
        )
      ) : (
        <>
          <p className="text-sm text-gray-600 mb-4">
            Found {totalResults} results for "{query}"
          </p>
          <div className="space-y-4">{results.map(renderResult)}</div>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchPage;
