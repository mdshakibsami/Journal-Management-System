import { unwrapApiData } from "../utils/apiResponse.js";
import { useEffect, useState } from "react";
import HeroSection from "../components/Home/HeroSection";
import JournalHighlightsSection from "../components/Home/JournalHighlightsSection";
import LatestArticles from "../components/Home/LatestArticles";
import EditorialBoardPreview from "../components/Home/EditorialBoardPreview";
import StatsSection from "../components/Home/StatsSection";
import PublishingWorkflow from "../components/Home/PublishingWorkflow";
import JournalsSection from "../components/Home/JournalsSection";
import CallToActionBand from "../components/Home/CallToActionBand";
import { getPublicSettings } from "../api/settings.api";

export default function HomePage() {
  const [heroContent, setHeroContent] = useState({
    title: "",
    description: "",
  });

  useEffect(() => {
    const fetchHeroContent = async () => {
      try {
        const response = await getPublicSettings();
        const data = unwrapApiData(response);
        setHeroContent({
          title: data?.heroSection?.title || "",
          description: data?.heroSection?.description || "",
        });
      } catch (error) {
        console.error("Failed to fetch hero content:", error);
      }
    };

    fetchHeroContent();
  }, []);

  return (
    <div className="bg-paper">
      <HeroSection
        title={heroContent.title}
        description={heroContent.description}
      />
      <JournalHighlightsSection />
      <LatestArticles />
      <EditorialBoardPreview />
      <StatsSection />
      <PublishingWorkflow />
      <JournalsSection />
      <CallToActionBand />
    </div>
  );
}
