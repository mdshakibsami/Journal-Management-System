import HomeHeader from "../components/Home/Navbar";
import HeroSection from "../components/Home/HeroSection";
import LatestArticles from "../components/Home/LatestArticles";
import JournalsSection from "../components/Home/JournalsSection";
import PublishingWorkflow from "../components/Home/PublishingWorkflow";
import StatsSection from "../components/Home/StatsSection";
import Announcements from "../components/Home/Announcements";
import HomeFooter from "../components/Home/HomeFooter";

export default function HomePage() {
  return (
    <div className="bg-white">
      <HomeHeader />
      <HeroSection />
      <JournalsSection />
      <LatestArticles />
      <PublishingWorkflow />
      <StatsSection />
      <Announcements />
      <HomeFooter />
    </div>
  );
}
