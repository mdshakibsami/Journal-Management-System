/**
 * Home Page
 * Public landing page with overview of the journal system
 */

import { Link } from "react-router-dom";
import {
  HiAcademicCap,
  HiDocumentText,
  HiGlobeAlt,
  HiShieldCheck,
  HiSearch,
  HiUserGroup,
} from "react-icons/hi";
import { Button, Card } from "../../components/common";
import { ROUTES } from "../../utils/constants";

/**
 * Feature Card Component
 */
const FeatureCard = ({ icon: Icon, title, description }) => (
  <Card className="text-center h-full">
    <div className="flex justify-center mb-4">
      <div className="p-3 bg-blue-100 rounded-lg">
        <Icon className="h-8 w-8 text-blue-600" />
      </div>
    </div>
    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600 text-sm">{description}</p>
  </Card>
);

/**
 * HomePage Component
 */
const HomePage = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <HiAcademicCap className="h-16 w-16" />
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Journal Publication Management System
            </h1>
            <p className="text-lg md:text-xl text-blue-100 max-w-3xl mx-auto mb-8">
              Jatiya Kabi Kazi Nazrul Islam University's official platform for
              academic journal publication, peer review, and digital archiving.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to={ROUTES.JOURNALS}>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50 border-white"
                >
                  Browse Journals
                </Button>
              </Link>
              <Link to={ROUTES.SUBMIT_ARTICLE}>
                <Button
                  variant="primary"
                  size="lg"
                  className="bg-blue-500 hover:bg-blue-400 border-blue-500"
                >
                  Submit Your Research
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              Why Publish With Us?
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our platform provides a seamless experience for authors,
              reviewers, and editors with modern features designed for academic
              excellence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={HiGlobeAlt}
              title="International Visibility"
              description="Reach a global academic audience with our indexed and searchable publication platform."
            />
            <FeatureCard
              icon={HiShieldCheck}
              title="Rigorous Peer Review"
              description="Double-blind peer review process ensuring quality and integrity of published research."
            />
            <FeatureCard
              icon={HiDocumentText}
              title="DOI Integration"
              description="All published articles receive Digital Object Identifiers for permanent citation."
            />
            <FeatureCard
              icon={HiSearch}
              title="Easy Discovery"
              description="Advanced search and filtering options to find relevant research quickly."
            />
            <FeatureCard
              icon={HiUserGroup}
              title="Author Support"
              description="Comprehensive guidelines and responsive editorial support throughout the process."
            />
            <FeatureCard
              icon={HiAcademicCap}
              title="Digital Archive"
              description="Permanent digital preservation ensuring long-term access to all publications."
            />
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-blue-600">8</p>
              <p className="text-gray-600 mt-2">Active Journals</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-blue-600">500+</p>
              <p className="text-gray-600 mt-2">Published Articles</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-blue-600">200+</p>
              <p className="text-gray-600 mt-2">Expert Reviewers</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-blue-600">50+</p>
              <p className="text-gray-600 mt-2">Countries Reached</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Publications Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Recent Publications
            </h2>
            <Link to={ROUTES.ARTICLES}>
              <Button variant="ghost">View All →</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Placeholder cards - will be replaced with actual data */}
            {[1, 2, 3].map((i) => (
              <Card key={i} className="hover:shadow-md transition-shadow">
                <div className="text-xs text-blue-600 font-medium mb-2">
                  Journal of Computer Science • Vol. 5, Issue 2
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  Sample Research Article Title {i}: Exploring New Frontiers in
                  Academic Research
                </h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                  This is a sample abstract describing the research findings and
                  methodology used in this academic paper...
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Dr. John Smith et al.</span>
                  <span className="text-gray-400">Jan 2026</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Ready to Share Your Research?
          </h2>
          <p className="text-blue-100 mb-8">
            Join our community of researchers and contribute to academic
            knowledge. Submit your manuscript today and reach a global audience.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to={ROUTES.REGISTER}>
              <Button
                size="lg"
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                Create Account
              </Button>
            </Link>
            <Link to={ROUTES.JOURNALS}>
              <Button
                variant="outline"
                size="lg"
                className="border-white text-white hover:bg-blue-500"
              >
                Explore Journals
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
