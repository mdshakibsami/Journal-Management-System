import { FiBook, FiBookOpen, FiUsers, FiGlobe } from "react-icons/fi";

const stats = [
  {
    label: "Articles Published",
    value: "12,450",
    icon: FiBook,
  },
  {
    label: "Active Journals",
    value: "28",
    icon: FiBookOpen,
  },
  {
    label: "Peer Reviewers",
    value: "3,200+",
    icon: FiUsers,
  },
  {
    label: "Countries Represented",
    value: "145",
    icon: FiGlobe,
  },
];

export default function StatsSection() {
  return (
    <section className="py-16 bg-green-600 text-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Our Impact</h2>
          <p className="text-green-100">
            Supporting global academic research and innovation
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <IconComponent className="w-12 h-12" />
                </div>
                <div className="text-4xl font-bold mb-2">{stat.value}</div>
                <p className="text-green-100">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
