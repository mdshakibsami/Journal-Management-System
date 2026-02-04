import { useRef, useState, useEffect } from "react";
import { FiBook, FiBookOpen, FiUsers, FiGlobe } from "react-icons/fi";
import useCountUp from "../../hooks/useCountUp";
import { getStatistics } from "../../api/public.api";

const StatCard = ({ stat, isVisible }) => {
  const IconComponent = stat.icon;
  const displayValue = useCountUp(stat.value, 2500, isVisible);
  const formattedValue = displayValue.toLocaleString();

  return (
    <div className="text-center px-2">
      <div className="flex justify-center mb-3 md:mb-4">
        <IconComponent className="w-8 h-8 md:w-12 md:h-12" />
      </div>
      <div className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1 md:mb-2">
        {formattedValue}
        {stat.suffix && <span>{stat.suffix}</span>}
      </div>
      <p className="text-sm md:text-base text-green-100">{stat.label}</p>
    </div>
  );
};

export default function StatsSection() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [stats, setStats] = useState([
    {
      label: "Articles Published",
      value: 0,
      icon: FiBook,
    },
    {
      label: "Total Volumes",
      value: 0,
      icon: FiBookOpen,
    },
    {
      label: "Peer Reviewers",
      value: 0,
      suffix: "+",
      icon: FiUsers,
    },
    {
      label: "Total Users",
      value: 0,
      suffix: "+",
      icon: FiGlobe,
    },
  ]);

  // Fetch statistics from API
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await getStatistics();
        const data = response.data.data || response.data;

        setStats([
          {
            label: "Articles Published",
            value: data.publishedArticles || 0,
            icon: FiBook,
          },
          {
            label: "Total Volumes",
            value: data.totalVolumes || 0,
            icon: FiBookOpen,
          },
          {
            label: "Peer Reviewers",
            value: data.totalReviewers || 0,
            suffix: "+",
            icon: FiUsers,
          },
          {
            label: "Total Users",
            value: data.totalUsers || 0,
            suffix: "+",
            icon: FiGlobe,
          },
        ]);
      } catch (error) {
        console.error("Failed to fetch statistics:", error);
        // Keep default values on error
      }
    };

    fetchStatistics();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-12 md:py-16 bg-green-600 text-white"
    >
      <div className="max-w-11/12 mx-auto px-4">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold ibm-plex-sans mb-2 md:mb-4">
            Our Impact
          </h2>
          <p className="text-sm md:text-base libre-baskerville text-green-100">
            Supporting global academic research and innovation
          </p>
        </div>

        <div className="grid gap-6 md:gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <StatCard key={index} stat={stat} isVisible={isVisible} />
          ))}
        </div>
      </div>
    </section>
  );
}
