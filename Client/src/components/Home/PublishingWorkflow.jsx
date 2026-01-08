import {
  FiFileText,
  FiSearch,
  FiUsers,
  FiEdit,
  FiCheckCircle,
} from "react-icons/fi";

const workflow = [
  {
    step: 1,
    title: "Manuscript Submission",
    description:
      "Authors submit their research papers through our online platform",
    icon: FiFileText,
  },
  {
    step: 2,
    title: "Editorial Screening",
    description:
      "Editorial team reviews submissions for scope and quality standards",
    icon: FiSearch,
  },
  {
    step: 3,
    title: "Peer Review",
    description: "Expert reviewers evaluate the manuscript anonymously",
    icon: FiUsers,
  },
  {
    step: 4,
    title: "Revision",
    description: "Authors address reviewer feedback and submit revisions",
    icon: FiEdit,
  },
  {
    step: 5,
    title: "Acceptance & Publication",
    description:
      "Approved papers are published and made available to the research community",
    icon: FiCheckCircle,
  },
];

export default function PublishingWorkflow() {
  return (
    <section className="pb-15 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div>
          <h2 className="text-4xl flex justify-center font-bold text-gray-900 mb-4">
            How Our Publishing Process Works
          </h2>
          <p className=" flex justify-center text-gray-600 mb-12">
            A transparent, rigorous peer-review process ensuring research
            quality
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          {workflow.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div key={item.step} className="relative">
                <div className="text-center">
                  {/* Icon */}
                  <div className="flex justify-center mb-4">
                    <div className="p-4 bg-green-100 rounded-full">
                      <IconComponent className="w-8 h-8 text-green-600" />
                    </div>
                  </div>

                  {/* Step Number */}
                  <div className="inline-block bg-green-600 text-white text-2xl rounded-full w-10 h-10  items-center justify-center font-bold mb-3">
                    <p className="mt-1">{item.step}</p>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{item.description}</p>
                </div>

                {/* Connector */}
                {index < workflow.length - 1 && (
                  <div className="hidden lg:block absolute -right-3 top-1/3 text-green-600 text-3xl font-light">
                    →
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
