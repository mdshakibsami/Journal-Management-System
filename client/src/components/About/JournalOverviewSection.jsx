import {
  FaBalanceScale,
  FaBook,
  FaCalendarAlt,
  FaCheckCircle,
  FaGlobe,
  FaUnlock,
  FaUserShield,
} from "react-icons/fa";

export default function JournalOverviewSection() {
  return (
    <>
        {/* ==================== JOURNAL OVERVIEW SECTION ==================== */}

        {/* Journal Overview */}
        <section
          id="journal-overview"
          className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaBook className="text-3xl text-navy" />
            <h2 className="text-2xl font-semibold font-serif text-navy">
              Journal Overview
            </h2>
          </div>
          <p className="text-ink font-sans leading-relaxed text-lg text-justify">
            The <strong>Journal of Nazrul University </strong> is a
            peer-reviewed academic journal dedicated to publishing high-quality
            original research and scholarly articles in the field of science and
            technology. The journal aims to promote research excellence and the
            dissemination of knowledge at national and international levels.
          </p>
        </section>

        {/* Aims and Scope */}
        <section
          id="aims-and-scope"
          className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaGlobe className="text-3xl text-navy" />
            <h2 className="text-2xl font-semibold font-serif text-navy">
              Aims and Scope
            </h2>
          </div>
          <p className="text-ink font-sans mb-4">
            The journal publishes research in the following areas:
          </p>
          <ul className="grid md:grid-cols-2 gap-3">
            {[
              "Computer Science & Information Technology",
              "Mathematics & Statistics",
              "Physics & Applied Physics",
              "Chemistry & Biochemistry",
              "Biology & Life Sciences",
              "Environmental Science",
              "Engineering & Technology",
              "Interdisciplinary studies related to the journal scope",
            ].map((area, index) => (
              <li key={index} className="flex items-center gap-2 text-ink">
                <FaCheckCircle className="text-navy shrink-0" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Policies Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Peer Review Policy */}
          <section
            id="peer-review"
            className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <FaUserShield className="text-3xl text-violet" />
              <h2 className="text-xl font-semibold text-navy">
                Peer Review Policy
              </h2>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-ink">
                <FaCheckCircle className="text-navy mt-1 shrink-0" />
                <span>Double-blind peer review process</span>
              </li>
              <li className="flex items-start gap-2 text-ink">
                <FaCheckCircle className="text-navy mt-1 shrink-0" />
                <span>Minimum two independent reviewers per manuscript</span>
              </li>
              <li className="flex items-start gap-2 text-ink">
                <FaCheckCircle className="text-navy mt-1 shrink-0" />
                <span>Ethical review practices strictly followed</span>
              </li>
            </ul>
          </section>

          {/* Publication Frequency */}
          <section className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-6">
              <FaCalendarAlt className="text-3xl text-burgundy" />
              <h2 className="text-xl font-semibold font-serif text-navy">
                Publication Frequency
              </h2>
            </div>
            <p className="text-ink text-lg">
              The journal is published <strong>biannually</strong> (twice per
              year), with issues released in June and December.
            </p>
          </section>

          {/* Open Access Policy */}
          <section className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-6">
              <FaUnlock className="text-3xl text-navy" />
              <h2 className="text-xl font-semibold font-serif text-navy">
                Open Access Policy
              </h2>
            </div>
            <p className="text-ink">
              All published articles are{" "}
              <strong>freely accessible to readers worldwide</strong>. We
              believe in removing barriers to knowledge and promoting the free
              exchange of ideas.
            </p>
          </section>

          {/* Ethics Statement */}
          <section className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-6">
              <FaBalanceScale className="text-3xl text-burgundy" />
              <h2 className="text-xl font-semibold font-serif text-navy">
                Ethics Statement
              </h2>
            </div>
            <p className="text-ink">
              The journal follows international publication ethics and
              plagiarism prevention standards, adhering to COPE (Committee on
              Publication Ethics) guidelines.
            </p>
          </section>
        </div>
    </>
  );
}
