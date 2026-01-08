/**
 * Archive Page
 * Browse historical articles and issues
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { HiArchive, HiCollection, HiCalendar } from "react-icons/hi";
import { Card, Button, Spinner, Select } from "../../components/common";
import { ROUTES } from "../../utils/constants";

/**
 * ArchivePage Component
 */
const ArchivePage = () => {
  const [archives, setArchives] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedJournal, setSelectedJournal] = useState("");

  // Generate year options
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => ({
    value: String(currentYear - i),
    label: String(currentYear - i),
  }));

  // Mock journals
  const journals = [
    { value: "", label: "All Journals" },
    { value: "1", label: "Journal of Computer Science" },
    { value: "2", label: "Journal of Environmental Studies" },
    { value: "3", label: "Journal of Medical Sciences" },
  ];

  // Fetch archives
  useEffect(() => {
    const fetchArchives = async () => {
      try {
        setIsLoading(true);

        // Mock data - organized by year and journal
        const mockArchives = [
          {
            year: 2025,
            journals: [
              {
                _id: "1",
                name: "Journal of Computer Science",
                issues: [
                  {
                    volume: 5,
                    issue: 1,
                    articlesCount: 12,
                    publishedDate: "2025-03-01",
                  },
                  {
                    volume: 5,
                    issue: 2,
                    articlesCount: 15,
                    publishedDate: "2025-06-01",
                  },
                  {
                    volume: 5,
                    issue: 3,
                    articlesCount: 10,
                    publishedDate: "2025-09-01",
                  },
                  {
                    volume: 5,
                    issue: 4,
                    articlesCount: 14,
                    publishedDate: "2025-12-01",
                  },
                ],
              },
              {
                _id: "2",
                name: "Journal of Environmental Studies",
                issues: [
                  {
                    volume: 3,
                    issue: 1,
                    articlesCount: 8,
                    publishedDate: "2025-03-01",
                  },
                  {
                    volume: 3,
                    issue: 2,
                    articlesCount: 11,
                    publishedDate: "2025-06-01",
                  },
                  {
                    volume: 3,
                    issue: 3,
                    articlesCount: 9,
                    publishedDate: "2025-09-01",
                  },
                ],
              },
            ],
          },
          {
            year: 2024,
            journals: [
              {
                _id: "1",
                name: "Journal of Computer Science",
                issues: [
                  {
                    volume: 4,
                    issue: 1,
                    articlesCount: 10,
                    publishedDate: "2024-03-01",
                  },
                  {
                    volume: 4,
                    issue: 2,
                    articlesCount: 12,
                    publishedDate: "2024-06-01",
                  },
                  {
                    volume: 4,
                    issue: 3,
                    articlesCount: 11,
                    publishedDate: "2024-09-01",
                  },
                  {
                    volume: 4,
                    issue: 4,
                    articlesCount: 13,
                    publishedDate: "2024-12-01",
                  },
                ],
              },
            ],
          },
        ];

        // Filter by year and journal if selected
        let filtered = mockArchives;
        if (selectedYear) {
          filtered = filtered.filter((a) => a.year === parseInt(selectedYear));
        }
        if (selectedJournal) {
          filtered = filtered
            .map((a) => ({
              ...a,
              journals: a.journals.filter((j) => j._id === selectedJournal),
            }))
            .filter((a) => a.journals.length > 0);
        }

        setArchives(filtered);
      } catch (error) {
        console.error("Error fetching archives:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArchives();
  }, [selectedYear, selectedJournal]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <HiArchive className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Archive</h1>
        </div>
        <p className="text-gray-600">
          Browse past issues and volumes of our academic journals.
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Year"
            options={[{ value: "", label: "All Years" }, ...years]}
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          />
          <Select
            label="Journal"
            options={journals}
            value={selectedJournal}
            onChange={(e) => setSelectedJournal(e.target.value)}
          />
        </div>
      </Card>

      {/* Archive Content */}
      {isLoading ? (
        <div className="py-12">
          <Spinner size="lg" />
        </div>
      ) : archives.length === 0 ? (
        <Card className="text-center py-12">
          <HiArchive className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No archives found
          </h3>
          <p className="text-gray-500">
            No archived issues match your selected filters.
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {archives.map((yearData) => (
            <div key={yearData.year}>
              {/* Year Header */}
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <HiCalendar className="h-6 w-6 text-gray-400" />
                {yearData.year}
              </h2>

              {/* Journals */}
              <div className="space-y-4">
                {yearData.journals.map((journal) => (
                  <Card key={journal._id}>
                    <div className="flex items-center gap-3 mb-4">
                      <HiCollection className="h-6 w-6 text-blue-600" />
                      <h3 className="text-lg font-semibold text-gray-900">
                        {journal.name}
                      </h3>
                    </div>

                    {/* Issues Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      {journal.issues.map((issue, index) => (
                        <Link
                          key={index}
                          to={`${ROUTES.JOURNALS}/${journal._id}?volume=${issue.volume}&issue=${issue.issue}`}
                          className="block p-4 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors group"
                        >
                          <p className="font-medium text-gray-900 group-hover:text-blue-600">
                            Vol. {issue.volume}, Issue {issue.issue}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {issue.articlesCount} articles
                          </p>
                        </Link>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ArchivePage;
