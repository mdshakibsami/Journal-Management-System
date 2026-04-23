import { Link } from "react-router-dom";

export default function HeroSection({ title, description }) {
  const heroTitle =
    title || "A Trusted Platform for Peer-Reviewed Academic Publishing";
  const heroDescription =
    description ||
    "Streamline your academic publishing journey. Submit manuscripts, manage peer reviews, and publish groundbreaking research with our comprehensive platform.";

  return (
    <section className="relative py-5 md:p-10 overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center "
        style={{
          backgroundImage: 'url("journal-1.jpg")',
        }}
      ></div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-green-800 opacity-85"></div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 text-center z-10">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold ibm-plex-sans text-white mb-4 md:mb-6">
          {heroTitle}
        </h1>

        <p className="text-base sm:text-lg md:text-xl libre-baskerville text-green-100 mb-6 md:mb-10 max-w-4xl mx-auto">
          {heroDescription}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <a
            href="/about-journal#call-for-papers"
            className="bg-white text-green-600 px-6 py-2 md:py-3 rounded-lg font-semibold transition text-sm md:text-base shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-green-700"
          >
            Call For Paper
          </a>
          <Link
            to="/dashboard/articles"
            className="border-2 border-white text-white px-6 py-2 md:py-3 rounded-lg font-semibold hover:bg-green-700 transition text-sm md:text-base"
          >
            Submit Manuscript
          </Link>
        </div>
      </div>
    </section>
  );
}
