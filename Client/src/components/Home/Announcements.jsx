import { FiBell, FiAlertCircle } from "react-icons/fi";

const announcements = [
  {
    id: 1,
    type: "Call for Papers",
    title: "2024 Climate Technology Research - Special Issue",
    deadline: "March 31, 2024",
    description: "We are seeking submissions for a special issue on sustainable energy technologies.",
    icon: FiBell,
  },
  {
    id: 2,
    type: "Call for Papers",
    title: "Artificial Intelligence in Healthcare Applications",
    deadline: "April 15, 2024",
    description: "Submit your research on AI-driven healthcare solutions and diagnostics.",
    icon: FiBell,
  },
  {
    id: 3,
    type: "Editorial Announcement",
    title: "New Editor-in-Chief for Nature Climate Change",
    deadline: "Effective Now",
    description: "We welcome our new Editor-in-Chief, Dr. Margaret Stevens.",
    icon: FiAlertCircle,
  },
  {
    id: 4,
    type: "Call for Papers",
    title: "Quantum Computing Breakthroughs",
    deadline: "May 10, 2024",
    description: "Share your latest quantum computing research and theoretical advances.",
    icon: FiBell,
  },
];

export default function Announcements() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-11/12 mx-auto px-4">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">Announcements & Calls for Papers</h2>
        <p className="text-gray-600 mb-12">
          Stay informed about submission deadlines and editorial updates
        </p>

        <div className="space-y-4">
          {announcements.map((announcement) => {
            const IconComponent = announcement.icon;
            return (
              <div
                key={announcement.id}
                className="border-l-4 border-green-600 bg-white p-6 rounded-r-lg hover:bg-gray-50 transition shadow-sm"
              >
                <div className="flex justify-between items-start mb-2 gap-4">
                  <div className="flex items-center gap-3">
                    <IconComponent className="text-green-600 text-xl flex-shrink-0" />
                    <span className="inline-block bg-green-600 text-white text-xs font-semibold px-3 py-1 rounded">
                      {announcement.type}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">Deadline: {announcement.deadline}</span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">{announcement.title}</h3>
                <p className="text-gray-700 mb-3">{announcement.description}</p>

                <button className="text-green-600 font-medium hover:text-green-700 transition">
                  Learn More →
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <button className="border-2 border-green-600 text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-green-50 transition">
            View All Announcements
          </button>
        </div>
      </div>
    </section>
  );
}
