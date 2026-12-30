import { Link } from "react-router-dom";

export default function CallForPaper() {
  return (
    <section className="bg-white">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-10">
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy mb-4">
            Call for Papers
          </h1>
          <p className="text-muted font-sans text-sm sm:text-base md:text-lg max-w-2xl mx-auto">
            Submit your original research to be considered for publication in
            our peer‑reviewed journals.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-paper border border-hairline rounded-lg p-5 sm:p-6">
            <h2 className="text-xl font-semibold font-serif text-navy mb-3">
              Submission Guidelines
            </h2>
            <ul className="text-ink font-sans text-sm space-y-2 list-disc pl-5">
              <li>Manuscripts should be original and not under review elsewhere.</li>
              <li>Follow the journal’s formatting and citation guidelines.</li>
              <li>Include an abstract and 3–6 keywords.</li>
              <li>Submit all figures and tables in high resolution.</li>
            </ul>
          </div>

          <div className="bg-paper border border-hairline rounded-lg p-5 sm:p-6">
            <h2 className="text-xl font-semibold font-serif text-navy mb-3">
              Important Dates
            </h2>
            <ul className="text-ink font-sans text-sm space-y-2">
              <li>Submission deadline: Rolling</li>
              <li>Initial review: 2–4 weeks</li>
              <li>Revision window: 2–3 weeks</li>
              <li>Publication: After acceptance</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/dashboard/articles"
            className="inline-flex items-center justify-center px-6 py-3 bg-navy text-white rounded-md font-semibold hover:bg-navy-hover transition"
          >
            Submit Manuscript
          </Link>
        </div>
      </div>
    </section>
  );
}
