import { useEffect, useState } from "react";
import HeroSection from "../components/Home/HeroSection";
import LatestArticles from "../components/Home/LatestArticles";
import JournalsSection from "../components/Home/JournalsSection";
import PublishingWorkflow from "../components/Home/PublishingWorkflow";
import StatsSection from "../components/Home/StatsSection";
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
        const data = response.data.data || response.data;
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
    <div className="bg-white">
      <HeroSection
        title={heroContent.title}
        description={heroContent.description}
      />
      <JournalsSection />
      <StatsSection />
      <LatestArticles />
      <PublishingWorkflow />
    </div>
  );
}
