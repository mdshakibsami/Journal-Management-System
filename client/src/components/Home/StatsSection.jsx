import { unwrapApiData } from "../../utils/apiResponse.js";
import { useRef, useState, useEffect } from "react";
import { FiBook, FiBookOpen, FiUsers, FiGlobe } from "react-icons/fi";
import useCountUp from "../../hooks/useCountUp";
import { getStatistics } from "../../api/public.api";

const StatCard = ({ stat, isVisible }) => {
  const IconComponent = stat.icon;
  const displayValue = useCountUp(stat.value, 2500, isVisible);
  const formattedValue = displayValue.toLocaleString();

  return (
    <div className="border-t border-white/15 pt-5 md:border-l md:border-t-0 md:pl-7 md:pt-0">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
          {stat.label}
        </p>
        <IconComponent className="h-5 w-5 text-white/45" />
      </div>
      <div className="font-serif text-4xl font-semibold tracking-tight text-white tabular-nums md:text-5xl">
        {formattedValue}
        {stat.suffix && <span className="text-white/70">{stat.suffix}</span>}
      </div>
    </div>
  );
};

export default function StatsSection() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [stats, setStats] = useState([
    { label: "Articles Published", value: 0, icon: FiBook },
    { label: "Total Volumes", value: 0, icon: FiBookOpen },
    { label: "Peer Reviewers", value: 0, suffix: "+", icon: FiUsers },
    { label: "Total Users", value: 0, suffix: "+", icon: FiGlobe },
  ]);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await getStatistics();
        const data = unwrapApiData(response);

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

    const node = sectionRef.current;
    if (node) observer.observe(node);

    return () => {
      if (node) observer.unobserve(node);
    };
  }, []);

  return (
    <section ref={sectionRef} className="bg-navy py-14 text-white md:py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
              Journal in Numbers
            </p>
            <h2 className="font-serif text-3xl font-semibold text-white md:text-4xl">
              Our Impact
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/65">
            Supporting rigorous academic research and scholarly communication.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} isVisible={isVisible} />
          ))}
        </div>
      </div>
    </section>
  );
}
