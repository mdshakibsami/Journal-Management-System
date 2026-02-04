import React from "react";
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

export default function Contact() {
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
      <div className="bg-gradient-to-r from-green-700 to-green-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <FaHeadset className="text-4xl" />
            <h1 className="text-4xl md:text-5xl font-bold">Contact Us</h1>
          </div>
          <p className="text-xl text-green-100">
            Get in touch with our editorial team
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Contact Information */}
          <div className="space-y-6">
            {/* Editorial Office */}
            <section className="bg-white rounded-xl shadow-md p-8">
              <div className="flex items-center gap-3 mb-6">
                <FaMapMarkerAlt className="text-3xl text-green-600" />
                <h2 className="text-2xl font-bold text-gray-900">
                  Editorial Office
                </h2>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="font-semibold text-gray-900 text-lg">
                    Journal of Nazrul University 
                  </p>
                  <p className="text-gray-600 mt-2">
                    Jatiya Kabi Kazi Nazrul Islam University
                  </p>
                  <p className="text-gray-600">Trishal, Mymensingh,Bangladesh</p>
                </div>
              </div>
            </section>

            {/* Email Contacts */}
            <section className="bg-white rounded-xl shadow-md p-8">
              <div className="flex items-center gap-3 mb-6">
                <FaEnvelope className="text-3xl text-blue-600" />
                <h2 className="text-2xl font-bold text-gray-900">Email</h2>
              </div>
              <div className="space-y-4">
                <a
                  href="mailto:editor@jkkniu-journal.org"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-green-50 transition group"
                >
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition">
                    <FaEnvelope className="text-green-600 text-xl" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Editor</p>
                    <p className="text-green-600 group-hover:text-green-700">
                      editor@jkkniu-journal.org
                    </p>
                  </div>
                </a>

                <a
                  href="mailto:support@jkkniu-journal.org"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-blue-50 transition group"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition">
                    <FaHeadset className="text-blue-600 text-xl" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Support</p>
                    <p className="text-blue-600 group-hover:text-blue-700">
                      support@jkkniu-journal.org
                    </p>
                  </div>
                </a>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <FaPhone className="text-purple-600 text-xl" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Office</p>
                  <p className="text-gray-600">+880 1XXX-XXXXXX</p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Inquiry Types */}
            <section className="bg-white rounded-xl shadow-md p-8">
              <div className="flex items-center gap-3 mb-6">
                <FaQuestionCircle className="text-3xl text-orange-600" />
                <h2 className="text-2xl font-bold text-gray-900">
                  Types of Inquiries
                </h2>
              </div>
              <div className="grid gap-4">
                {inquiryTypes.map((type, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <type.icon className="text-green-600 text-xl" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {type.title}
                      </h3>
                      <p className="text-gray-600 text-sm">{type.desc}</p>
                    </div>
                    <FaCheckCircle className="text-green-500 ml-auto flex-shrink-0" />
                  </div>
                ))}
              </div>
            </section>

            {/* Response Time */}
            <section className="bg-green-50 border border-green-200 rounded-xl p-8">
              <div className="flex items-center gap-3 mb-4">
                <FaClock className="text-3xl text-green-600" />
                <h2 className="text-2xl font-bold text-gray-900">
                  Response Time
                </h2>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-green-600">2-3</p>
                  <p className="text-gray-600">Working Days</p>
                </div>
                <div className="border-l border-green-300 pl-4">
                  <p className="text-gray-700">
                    We aim to respond to all inquiries within 2-3 working days.
                    For urgent matters, please mention "URGENT" in your email
                    subject line.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
