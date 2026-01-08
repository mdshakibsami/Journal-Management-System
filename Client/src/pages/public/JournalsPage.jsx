/**
 * Journals Page
 * Lists all available journals
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { HiBookOpen, HiCalendar, HiDocumentText } from "react-icons/hi";
import {
  Card,
  Button,
  Spinner,
  EmptyState,
  SearchInput,
} from "../../components/common";
import { ROUTES } from "../../utils/constants";
// TODO: Uncomment when backend is ready
// import { getAllJournals } from '../../services/journalService';

/**
 * JournalsPage Component
 */
const JournalsPage = () => {
  const [journals, setJournals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch journals
  useEffect(() => {
    const fetchJournals = async () => {
      try {
        setIsLoading(true);
        // TODO: Replace with actual API call
        // const response = await getAllJournals();
        // setJournals(response.data);

        // Mock data
        const mockJournals = [
          {
            _id: "1",
            name: "Journal of Computer Science",
            description:
              "Peer-reviewed journal covering all aspects of computer science including algorithms, artificial intelligence, software engineering, and data science.",
            issn: "2789-1234",
            articlesCount: 156,
            latestIssue: "Vol. 5, Issue 2 (2025)",
            coverImage: null,
          },
          {
            _id: "2",
            name: "Journal of Environmental Studies",
            description:
              "Focuses on environmental research, sustainability, climate change impacts, and conservation strategies.",
            issn: "2789-5678",
            articlesCount: 89,
            latestIssue: "Vol. 3, Issue 4 (2025)",
            coverImage: null,
          },
          {
            _id: "3",
            name: "Journal of Medical Sciences",
            description:
              "Publishing advances in medical research, clinical studies, and healthcare innovations.",
            issn: "2789-9012",
            articlesCount: 234,
            latestIssue: "Vol. 7, Issue 1 (2026)",
            coverImage: null,
          },
          {
            _id: "4",
            name: "Journal of Social Sciences",
            description:
              "Interdisciplinary journal covering sociology, psychology, anthropology, and political science.",
            issn: "2789-3456",
            articlesCount: 67,
            latestIssue: "Vol. 2, Issue 3 (2025)",
            coverImage: null,
          },
        ];

        setJournals(mockJournals);
      } catch (error) {
        console.error("Error fetching journals:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJournals();
  }, []);

  // Filter journals based on search
  const filteredJournals = journals.filter(
    (journal) =>
      journal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      journal.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Journals</h1>
        <p className="text-gray-600">
          Browse our collection of peer-reviewed academic journals across
          various disciplines.
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery("")}
          placeholder="Search journals..."
          className="max-w-md"
        />
      </div>

      {/* Journals Grid */}
      {isLoading ? (
        <div className="py-12">
          <Spinner size="lg" />
        </div>
      ) : filteredJournals.length === 0 ? (
        <EmptyState
          title="No journals found"
          description={
            searchQuery
              ? "No journals match your search. Try different keywords."
              : "No journals are available at the moment."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJournals.map((journal) => (
            <Card
              key={journal._id}
              className="hover:shadow-md transition-shadow"
            >
              <div className="flex gap-4">
                {/* Journal Icon/Cover */}
                <div className="flex-shrink-0 w-20 h-28 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <HiBookOpen className="h-10 w-10 text-white" />
                </div>

                {/* Journal Info */}
                <div className="flex-1 min-w-0">
                  <Link
                    to={`${ROUTES.JOURNALS}/${journal._id}`}
                    className="text-lg font-semibold text-gray-900 hover:text-blue-600 line-clamp-1"
                  >
                    {journal.name}
                  </Link>

                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {journal.description}
                  </p>

                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <HiDocumentText className="h-4 w-4" />
                      {journal.articlesCount} articles
                    </span>
                    <span className="flex items-center gap-1">
                      <HiCalendar className="h-4 w-4" />
                      {journal.latestIssue}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    ISSN: {journal.issn}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                <Link to={`${ROUTES.JOURNALS}/${journal._id}`}>
                  <Button variant="ghost" size="sm">
                    View Journal →
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default JournalsPage;
