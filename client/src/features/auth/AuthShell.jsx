import { Link } from "react-router-dom";
import { FaArrowLeft, FaCheckCircle } from "react-icons/fa";

const highlights = [
  "Double-blind editorial review",
  "Structured manuscript workflow",
  "Permanent scholarly archive",
];

export default function AuthShell({ eyebrow, title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-paper px-4 py-8 md:py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-navy"
        >
          <FaArrowLeft className="h-3.5 w-3.5" />
          Back to Journal
        </Link>

        <div className="grid overflow-hidden rounded-lg border border-hairline bg-white lg:grid-cols-[1.05fr_1fr]">
          <aside className="relative hidden flex-col justify-between bg-navy p-10 text-white lg:flex lg:p-12">
            <div>
              <div className="mb-10 flex items-center gap-3">
                <img
                  src="/JMS_Logo.png"
                  alt=""
                  className="h-12 w-12 object-contain"
                />
                <div>
                  <p className="font-serif text-xl font-semibold text-white">
                    Journal of Nazrul University
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                    Jatiya Kabi Kazi Nazrul Islam University
                  </p>
                </div>
              </div>

              <div className="mb-6 h-px w-12 bg-burgundy" />
              <p className="font-serif text-3xl leading-tight text-white">
                Advancing rigorous scholarship and scholarly communication.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-white/65">
                Access the editorial workspace to submit manuscripts, manage peer
                review, and follow your research through publication.
              </p>
            </div>

            <ul className="mt-12 space-y-3 border-t border-white/10 pt-7">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-white/70">
                  <FaCheckCircle className="h-3.5 w-3.5 text-burgundy-line" />
                  {item}
                </li>
              ))}
            </ul>
          </aside>

          <section className="flex items-center px-6 py-10 sm:px-10 lg:px-12">
            <div className="w-full">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
                {eyebrow}
              </p>
              <h1 className="font-serif text-3xl font-semibold tracking-[-0.015em] text-navy">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {subtitle}
                </p>
              )}
              <div className="mt-7">{children}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
