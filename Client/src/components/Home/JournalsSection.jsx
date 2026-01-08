import { FiArrowRight } from "react-icons/fi";
import { FaBook } from "react-icons/fa";

const mockJournals = [
  {
    id: 1,
    title: "Nature Climate Change",
    scope: "Environmental science and climate research",
    issn: "1758-6798",
    frequency: "Monthly",
  },
  {
    id: 2,
    title: "IEEE Quantum Computing",
    scope: "Quantum computing theory and applications",
    issn: "2767-9659",
    frequency: "Quarterly",
  },
  {
    id: 3,
    title: "Renewable Energy Review",
    scope: "Sustainable energy solutions and technology",
    issn: "1364-0321",
    frequency: "Monthly",
  },
  {
    id: 4,
    title: "Journal of Neuroscience",
    scope: "Brain science and neurological research",
    issn: "0270-6474",
    frequency: "Weekly",
  },
  {
    id: 5,
    title: "Molecular Cell Biology",
    scope: "Cellular mechanisms and molecular processes",
    issn: "1097-2765",
    frequency: "Bi-weekly",
  },
  {
    id: 6,
    title: "Artificial Intelligence Review",
    scope: "Machine learning and AI advancements",
    issn: "0269-2821",
    frequency: "Monthly",
  },
];

export default function JournalsSection() {
  return (
    <section id="journals" className="py-16 bg-gray-50">
      <div className="max-w-11/12 mx-auto px-4">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Journals</h2>
        <p className="text-gray-600 mb-12">
          Explore our collection of peer-reviewed academic journals
        </p>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mockJournals.map((journal) => (
            <div
              key={journal.id}
              className="bg-white rounded-lg border-2 border-gray-200 p-6 hover:border-green-600 transition"
            >
              <div className="flex gap-3 items-start mb-3">
                <FaBook className="text-green-600 text-2xl flex-shrink-0" />
                <h3 className="text-lg font-semibold text-gray-900 hover:text-green-600 cursor-pointer">
                  {journal.title}
                </h3>
              </div>

              <p className="text-gray-700 mb-4">{journal.scope}</p>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <p>
                  <strong>ISSN:</strong> {journal.issn}
                </p>
                <p>
                  <strong>Frequency:</strong> {journal.frequency}
                </p>
              </div>

              <button className="text-green-600 font-medium hover:text-green-700 transition flex items-center gap-2">
                View Journal <FiArrowRight />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
