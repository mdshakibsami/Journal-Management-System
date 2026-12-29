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
    <section className="border-t border-hairline bg-white py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
            Editorial Process
          </p>
          <h2 className="font-serif text-3xl font-semibold text-navy md:text-4xl">
            How Our Publishing Process Works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            A transparent, rigorous peer-review process ensuring research
            quality.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {workflow.map((item) => {
            const IconComponent = item.icon;
            return (
              <li
                key={item.step}
                className="border-t border-hairline pt-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-serif text-3xl font-semibold text-burgundy tabular-nums">
                    {String(item.step).padStart(2, "0")}
                  </span>
                  <IconComponent className="h-5 w-5 text-navy/60" />
                </div>
                <h3 className="font-serif text-lg font-semibold leading-snug text-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
