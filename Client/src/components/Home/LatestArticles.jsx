import { FiArrowRight, FiBook } from "react-icons/fi";

const mockArticles = [
  {
    id: 1,
    title: "Machine Learning Applications in Climate Forecasting",
    authors: ["Dr. Sarah Johnson", "Prof. Michael Chen"],
    journal: "Nature Climate Change",
    volume: "12",
    issue: "3",
    abstract: "This study explores advanced ML algorithms for predicting long-term climate patterns with 94% accuracy improvements.",
  },
  {
    id: 2,
    title: "Quantum Computing and Cryptography: A New Paradigm",
    authors: ["Dr. Emily Rodriguez", "Dr. Alan Pierce"],
    journal: "IEEE Quantum Computing",
    volume: "8",
    issue: "2",
    abstract: "We present novel quantum algorithms that challenge current encryption standards and propose post-quantum solutions.",
  },
  {
    id: 3,
    title: "Sustainable Energy Solutions: Solar Panel Efficiency",
    authors: ["Prof. James Wilson", "Dr. Sophia Kumar"],
    journal: "Renewable Energy Review",
    volume: "15",
    issue: "4",
    abstract: "Our research demonstrates a 28% improvement in photovoltaic efficiency using nanostructured materials.",
  },
  {
    id: 4,
    title: "The Microbiome's Role in Neurological Health",
    authors: ["Dr. Lisa Thompson", "Dr. Robert Martinez"],
    journal: "Journal of Neuroscience",
    volume: "19",
    issue: "1",
    abstract: "Recent discoveries link gut microbiota composition to neurodegenerative disease prevention.",
  },
];

export default function LatestArticles() {
  return (
    <section id="articles" className="py-16 bg-white">
      <div className="max-w-11/12 mx-auto px-4">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">Latest Published Articles</h2>
        <p className="text-gray-600 mb-12">
          Discover cutting-edge research from our peer-reviewed journals
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          {mockArticles.map((article) => (
            <article
              key={article.id}
              className="bg-gray-50 rounded-lg shadow hover:shadow-lg transition p-6 border-l-4 border-green-600"
            >
              <div className="flex gap-3 items-start mb-3">
                <FiBook className="text-green-600 text-xl flex-shrink-0 mt-1" />
                <h3 className="text-xl font-semibold text-gray-900 hover:text-green-600 cursor-pointer">
                  {article.title}
                </h3>
              </div>

              <p className="text-sm text-gray-600 mb-3">
                <strong>Authors:</strong> {article.authors.join(", ")}
              </p>

              <div className="flex gap-4 text-sm text-gray-500 mb-4">
                <span className="font-medium">{article.journal}</span>
                <span>Vol. {article.volume}, Issue {article.issue}</span>
              </div>

              <p className="text-gray-700 mb-4 line-clamp-2">{article.abstract}</p>

              <button className="text-green-600 font-medium hover:text-green-700 transition flex items-center gap-2">
                Read Article <FiArrowRight />
              </button>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition">
            View All Articles
          </button>
        </div>
      </div>
    </section>
  );
}
