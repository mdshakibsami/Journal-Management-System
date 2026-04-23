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
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl flex justify-center font-bold ibm-plex-sans text-gray-900 mb-2 md:mb-4">
            How Our Publishing Process Works
          </h2>
          <p className="flex justify-center text-sm md:text-base libre-baskerville text-gray-600 mb-8 md:mb-12">
            A transparent, rigorous peer-review process ensuring research
            quality
          </p>
        </div>

        <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {workflow.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div key={item.step} className="relative">
                <div className="text-center px-2 md:px-0">
                  {/* Icon */}
                  <div className="flex justify-center mb-3 md:mb-4">
                    <div className="p-3 md:p-4 bg-green-100 rounded-full">
                      <IconComponent className="w-6 h-6 md:w-8 md:h-8 text-green-600" />
                    </div>
                  </div>

                  {/* Step Number */}
                  <div className="inline-block bg-green-600 text-white text-lg md:text-2xl rounded-full w-8 h-8 md:w-10 md:h-10 flex items-center justify-center font-bold pt-1">
                    {item.step}
                  </div>

                  {/* Content */}
                  <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1 md:mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs md:text-sm text-gray-600">{item.description}</p>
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
