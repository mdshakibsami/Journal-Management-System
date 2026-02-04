import React from "react";
import {
  FaBook,
  FaGlobe,
  FaUserShield,
  FaCalendarAlt,
  FaUnlock,
  FaBalanceScale,
  FaPenFancy,
  FaFileAlt,
  FaCheckCircle,
  FaClipboardList,
  FaUsers,
} from "react-icons/fa";

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-700 to-green-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            About the Journal
          </h1>
          <p className="text-xl text-green-100">
            Advancing knowledge through rigorous research and scholarly
            excellence
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Journal Overview */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaBook className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Journal Overview
            </h2>
          </div>
          <p className="text-gray-700 leading-relaxed text-lg">
            The <strong>JKKNIU Journal of Science and Technology</strong> is a
            peer-reviewed academic journal dedicated to publishing high-quality
            original research and scholarly articles in various fields of
            science and technology. The journal aims to promote research
            excellence and the dissemination of knowledge at national and
            international levels.
          </p>
        </section>

        {/* Aims and Scope */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaGlobe className="text-3xl text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">Aims and Scope</h2>
          </div>
          <p className="text-gray-700 mb-4">
            The journal publishes research in the following areas:
          </p>
          <ul className="grid md:grid-cols-2 gap-3">
            {[
              "Computer Science & Information Technology",
              "Mathematics & Statistics",
              "Physics & Applied Physics",
              "Chemistry & Biochemistry",
              "Biology & Life Sciences",
              "Environmental Science",
              "Engineering & Technology",
              "Interdisciplinary studies related to the journal scope",
            ].map((area, index) => (
              <li key={index} className="flex items-center gap-2 text-gray-700">
                <FaCheckCircle className="text-green-500 flex-shrink-0" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Policies Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Peer Review Policy */}
          <section className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <FaUserShield className="text-3xl text-purple-600" />
              <h2 className="text-xl font-bold text-gray-900">
                Peer Review Policy
              </h2>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-gray-700">
                <FaCheckCircle className="text-green-500 mt-1 flex-shrink-0" />
                <span>Double-blind peer review process</span>
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <FaCheckCircle className="text-green-500 mt-1 flex-shrink-0" />
                <span>Minimum two independent reviewers per manuscript</span>
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <FaCheckCircle className="text-green-500 mt-1 flex-shrink-0" />
                <span>Ethical review practices strictly followed</span>
              </li>
            </ul>
          </section>

          {/* Publication Frequency */}
          <section className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <FaCalendarAlt className="text-3xl text-orange-600" />
              <h2 className="text-xl font-bold text-gray-900">
                Publication Frequency
              </h2>
            </div>
            <p className="text-gray-700 text-lg">
              The journal is published <strong>biannually</strong> (twice per
              year), with issues released in June and December.
            </p>
          </section>

          {/* Open Access Policy */}
          <section className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <FaUnlock className="text-3xl text-green-600" />
              <h2 className="text-xl font-bold text-gray-900">
                Open Access Policy
              </h2>
            </div>
            <p className="text-gray-700">
              All published articles are{" "}
              <strong>freely accessible to readers worldwide</strong>. We
              believe in removing barriers to knowledge and promoting the free
              exchange of ideas.
            </p>
          </section>

          {/* Ethics Statement */}
          <section className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <FaBalanceScale className="text-3xl text-red-600" />
              <h2 className="text-xl font-bold text-gray-900">
                Ethics Statement
              </h2>
            </div>
            <p className="text-gray-700">
              The journal follows international publication ethics and
              plagiarism prevention standards, adhering to COPE (Committee on
              Publication Ethics) guidelines.
            </p>
          </section>
        </div>

        {/* Author Guidelines Section */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaPenFancy className="text-3xl text-indigo-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Author Guidelines
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Submission Requirements */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FaClipboardList className="text-green-600" />
                Submission Requirements
              </h3>
              <ul className="space-y-2">
                {[
                  "Original and unpublished work",
                  "Written in clear academic English",
                  "Properly cited and referenced",
                  "Follow the manuscript template",
                ].map((req, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 text-gray-700"
                  >
                    <FaCheckCircle className="text-green-500 flex-shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Manuscript Structure */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FaFileAlt className="text-blue-600" />
                Manuscript Structure
              </h3>
              <ol className="space-y-2">
                {[
                  "Title",
                  "Abstract (150–250 words)",
                  "Keywords (3–6)",
                  "Introduction",
                  "Methodology",
                  "Results & Discussion",
                  "Conclusion",
                  "References",
                ].map((item, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 text-gray-700"
                  >
                    <span className="w-6 h-6 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Formatting Guidelines */}
          <div className="mt-8 p-6 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Formatting Guidelines
            </h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <p className="text-sm text-gray-500">Font</p>
                <p className="font-semibold text-gray-800">Times New Roman</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <p className="text-sm text-gray-500">Font Size</p>
                <p className="font-semibold text-gray-800">12 pt</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <p className="text-sm text-gray-500">Line Spacing</p>
                <p className="font-semibold text-gray-800">1.5</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <p className="text-sm text-gray-500">Citation Style</p>
                <p className="font-semibold text-gray-800">APA 7th Edition</p>
              </div>
            </div>
          </div>

          {/* Plagiarism Policy */}
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <h3 className="text-lg font-semibold text-red-800 mb-2">
              Plagiarism Policy
            </h3>
            <p className="text-red-700">
              Maximum similarity allowed: <strong>15-20%</strong>. All
              submissions are checked using plagiarism detection software before
              review.
            </p>
          </div>
        </section>

        {/* Editorial Board */}
        <section className="bg-white rounded-xl shadow-md p-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUsers className="text-3xl text-teal-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Editorial Board
            </h2>
          </div>

          {/* Editor-in-Chief */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
              Editor-in-Chief
            </h3>
            <div className="bg-green-50 p-6 rounded-lg">
              <p className="text-xl font-bold text-gray-900">
                Dr. [Editor Name]
              </p>
              <p className="text-gray-600">
                Department of [Subject], JKKNIU, Bangladesh
              </p>
            </div>
          </div>

          {/* Associate Editors */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
              Associate Editors
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  name: "Dr. [Name]",
                  affiliation: "Department of [Subject], JKKNIU",
                },
                {
                  name: "Dr. [Name]",
                  affiliation: "Department of [Subject], JKKNIU",
                },
              ].map((editor, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-semibold text-gray-900">{editor.name}</p>
                  <p className="text-gray-600 text-sm">{editor.affiliation}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Editorial Board Members */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
              Editorial Board Members
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                {
                  name: "Dr. [Name]",
                  institution: "Institution",
                  country: "Country",
                },
                {
                  name: "Dr. [Name]",
                  institution: "Institution",
                  country: "Country",
                },
                {
                  name: "Dr. [Name]",
                  institution: "Institution",
                  country: "Country",
                },
                {
                  name: "Dr. [Name]",
                  institution: "Institution",
                  country: "Country",
                },
                {
                  name: "Dr. [Name]",
                  institution: "Institution",
                  country: "Country",
                },
                {
                  name: "Dr. [Name]",
                  institution: "Institution",
                  country: "Country",
                },
              ].map((member, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-semibold text-gray-900">{member.name}</p>
                  <p className="text-gray-600 text-sm">
                    {member.institution}, {member.country}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
