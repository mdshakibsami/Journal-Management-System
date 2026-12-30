export default function AboutJournalHero() {
  return (
    <>
      {/* Hero Section */}
      <div className="relative text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("/about.jpg")' }}
        />
        <div className="absolute inset-0 bg-navy opacity-95"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-12 md:py-16">
          <div className="flex items-center gap-3 mb-4">
            <h1 className="text-2xl sm:text-3xl font-semibold font-serif">
              About Journal
            </h1>
          </div>
          <p className="text-xl font-sans text-white/80">
            Advancing knowledge through rigorous research and scholarly
            excellence
          </p>
        </div>
      </div>
    </>
  );
}
