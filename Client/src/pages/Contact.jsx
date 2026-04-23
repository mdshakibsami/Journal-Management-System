import React, { useEffect, useState } from "react";
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaClock,
  FaCheckCircle,
  FaHeadset,
  FaQuestionCircle,
  FaFileAlt,
  FaSearch,
  FaTools,
  FaComments,
} from "react-icons/fa";
import { getPublicSettings } from "../api/settings.api";

export default function Contact() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getPublicSettings();
        setSettings(response.data.data || response.data);
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      }
    };

    fetchSettings();
  }, []);

  const inquiryTypes = [
    {
      icon: FaFileAlt,
      title: "Manuscript Submission",
      desc: "Questions about submitting your research",
    },
    {
      icon: FaSearch,
      title: "Review Status",
      desc: "Track your manuscript review progress",
    },
    {
      icon: FaTools,
      title: "Technical Support",
      desc: "Help with the submission system",
    },
    {
      icon: FaComments,
      title: "General Inquiries",
      desc: "Any other questions or feedback",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("/contractUs.jpg")' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-green-800 opacity-85"></div>
        <div className="relative max-w-11/12 mx-auto px-4 py-10 sm:py-12 md:py-16">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold ibm-plex-sans">
              Contact Us
            </h1>
          </div>
          <p className="text-base sm:text-lg md:text-xl libre-baskerville text-green-100">
            Get in touch with our editorial team
          </p>
        </div>
      </div>

      <div className="max-w-11/12 mx-auto px-4 py-8 sm:py-10 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Contact Information */}
          <div className="space-y-4 sm:space-y-6 flex flex-col">
            {/* Editorial Office */}
            <section className="bg-white rounded-xl shadow-md p-5 sm:p-6 md:p-8">
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <FaMapMarkerAlt className="text-2xl sm:text-3xl text-green-600" />
                <h2 className="text-xl sm:text-2xl font-bold ibm-plex-sans text-gray-900">
                  Editorial Office
                </h2>
              </div>
              <div className="space-y-4">
                <div className="p-3 sm:p-4 bg-gray-50 rounded-lg">
                  <p className="font-semibold text-gray-900 text-base sm:text-lg">
                    Journal of Nazrul University
                  </p>
                  <p className="text-sm sm:text-base text-gray-600 mt-2">
                    Jatiya Kabi Kazi Nazrul Islam University
                  </p>
                  <p className="text-sm sm:text-base text-gray-600">
                    Trishal, Mymensingh,Bangladesh
                  </p>
                </div>
              </div>
            </section>

            {/* Email Contacts */}
            <section className="bg-white rounded-xl shadow-md p-5 sm:p-6 md:p-8 flex-1">
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <FaHeadset className="text-2xl sm:text-3xl text-blue-600" />
                <h2 className="text-xl sm:text-2xl font-bold ibm-plex-sans text-gray-900">
                  Support
                </h2>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {settings?.contractInfo?.email && (
                  <a
                    href={`mailto:${settings.contractInfo.email}`}
                    className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-blue-50 transition group"
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition flex-shrink-0">
                      <FaEnvelope className="text-blue-600 text-lg sm:text-xl" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 text-sm sm:text-base">
                        Email
                      </p>
                      <p className="text-blue-600 group-hover:text-blue-700 text-xs sm:text-sm break-all">
                        {settings.contractInfo.email}
                      </p>
                    </div>
                  </a>
                )}
                {settings?.contractInfo?.phone && (
                  <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <FaPhone className="text-purple-600 text-lg sm:text-xl" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm sm:text-base">
                        Office
                      </p>
                      <p className="text-gray-600 text-xs sm:text-sm">
                        {settings.contractInfo.phone}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-4 sm:space-y-6">
            {/* Inquiry Types */}
            <section className="bg-white rounded-xl shadow-md p-5 sm:p-6 md:p-8 h-full flex flex-col">
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <FaQuestionCircle className="text-2xl sm:text-3xl text-orange-600" />
                <h2 className="text-xl sm:text-2xl font-bold ibm-plex-sans text-gray-900">
                  Types of Inquiries
                </h2>
              </div>
              <div className="flex flex-col justify-between gap-5 sm:gap-6 md:gap-7 flex-1">
                {inquiryTypes.map((type, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <type.icon className="text-green-600 text-lg sm:text-xl" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
                        {type.title}
                      </h3>
                      <p className="text-gray-600 text-xs sm:text-sm">
                        {type.desc}
                      </p>
                    </div>
                    <FaCheckCircle className="text-green-500 flex-shrink-0 text-sm sm:text-base" />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
