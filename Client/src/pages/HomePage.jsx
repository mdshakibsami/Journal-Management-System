import HeroSection from "../components/Home/HeroSection";
import LatestArticles from "../components/Home/LatestArticles";
import JournalsSection from "../components/Home/JournalsSection";
import PublishingWorkflow from "../components/Home/PublishingWorkflow";
import StatsSection from "../components/Home/StatsSection";

export default function HomePage() {
  return (
    <div className="bg-white">
      <HeroSection />
      <JournalsSection />
      <LatestArticles />
      <PublishingWorkflow />
      <StatsSection />
    </div>
  );
}
