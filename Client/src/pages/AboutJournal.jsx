import React from "react";
import {
  FaBook,
  FaGlobe,
  FaUserShield,
  FaCalendarAlt,
  FaUnlock,
  FaBalanceScale,
  FaCheckCircle,
  FaPenFancy,
  FaFileAlt,
  FaClipboardList,
  FaExclamationTriangle,
  FaUpload,
  FaUsers,
  FaUserTie,
  FaUserGraduate,
  FaEnvelope,
  FaUniversity,
  FaHandshake,
} from "react-icons/fa";

export default function AboutJournal() {
  const editorInChief = {
    name: "Dr. Mohammad Abdul Karim",
    affiliation: "Department of Computer Science & Engineering",
    institution: "Jatiya Kabi Kazi Nazrul Islam University",
    country: "Bangladesh",
    email: "editor@jkkniu-journal.org",
  };

  const associateEditors = [
    {
      name: "Dr. Fatima Begum",
      affiliation: "Department of Mathematics",
      institution: "JKKNIU",
    },
    {
      name: "Dr. Ahmed Rahman",
      affiliation: "Department of Physics",
      institution: "JKKNIU",
    },
    {
      name: "Dr. Kamal Hossain",
      affiliation: "Department of Chemistry",
      institution: "JKKNIU",
    },
  ];

  const editorialBoardMembers = [
    { name: "Dr. James Wilson", institution: "MIT", country: "USA" },
    {
      name: "Dr. Sarah Chen",
      institution: "Stanford University",
      country: "USA",
    },
    { name: "Dr. Rajesh Kumar", institution: "IIT Delhi", country: "India" },
    {
      name: "Dr. Maria Garcia",
      institution: "University of Barcelona",
      country: "Spain",
    },
    {
      name: "Dr. Liu Wei",
      institution: "Tsinghua University",
      country: "China",
    },
    {
      name: "Dr. Ahmed Hassan",
      institution: "Cairo University",
      country: "Egypt",
    },
    {
      name: "Dr. Tanaka Yuki",
      institution: "University of Tokyo",
      country: "Japan",
    },
    {
      name: "Dr. Rahman Ali",
      institution: "University of Dhaka",
      country: "Bangladesh",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-700 to-green-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <FaBook className="text-4xl" />
            <h1 className="text-4xl md:text-5xl font-bold">
              About the Journal
            </h1>
          </div>
          <p className="text-xl text-green-100">
            Advancing knowledge through rigorous research and scholarly
            excellence
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* ==================== JOURNAL OVERVIEW SECTION ==================== */}

        {/* Journal Overview */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaBook className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Journal Overview
            </h2>
          </div>
          <p className="text-gray-700 leading-relaxed text-lg">
            The <strong>Journal of Nazrul University </strong> is a peer-reviewed academic
            journal dedicated to publishing high-quality original research and
            scholarly articles in the field of science and technology. The
            journal aims to promote research excellence and the dissemination of
            knowledge at national and international levels.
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

        {/* ==================== AUTHOR GUIDELINES SECTION ==================== */}

        <div className="border-t-4 border-green-600 my-12"></div>

        <div className="flex items-center gap-3 mb-8">
          <FaPenFancy className="text-4xl text-green-600" />
          <h2 className="text-3xl font-bold text-gray-900">
            Author Guidelines
          </h2>
        </div>

        {/* Submission Requirements */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaClipboardList className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Submission Requirements
            </h2>
          </div>
          <p className="text-gray-700 mb-4">
            Authors are requested to ensure that their manuscripts meet the
            following requirements:
          </p>
          <ul className="space-y-3">
            {[
              "Original and unpublished work",
              "Written in clear academic English",
              "Properly cited and referenced",
              "Free from plagiarism (maximum 15-20% similarity)",
              "Follows the journal's formatting guidelines",
            ].map((req, index) => (
              <li key={index} className="flex items-center gap-3 text-gray-700">
                <FaCheckCircle className="text-green-500 flex-shrink-0" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Manuscript Structure */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaFileAlt className="text-3xl text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Manuscript Structure
            </h2>
          </div>
          <p className="text-gray-700 mb-6">
            Please structure your manuscript according to the following format:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                num: 1,
                title: "Title",
                desc: "Clear, concise, and descriptive",
              },
              {
                num: 2,
                title: "Abstract",
                desc: "150–250 words summarizing the research",
              },
              { num: 3, title: "Keywords", desc: "3–6 keywords for indexing" },
              {
                num: 4,
                title: "Introduction",
                desc: "Background, objectives, and scope",
              },
              {
                num: 5,
                title: "Methodology",
                desc: "Research design, methods, and materials",
              },
              {
                num: 6,
                title: "Results & Discussion",
                desc: "Findings and their interpretation",
              },
              { num: 7, title: "Conclusion", desc: "Summary and implications" },
              {
                num: 8,
                title: "References",
                desc: "All cited sources in proper format",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
              >
                <span className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                  {item.num}
                </span>
                <div>
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-gray-600 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Formatting Guidelines */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaPenFancy className="text-3xl text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Formatting Guidelines
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-serif text-green-700">Aa</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Font</p>
              <p className="font-semibold text-gray-800">Times New Roman</p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-700">12</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Font Size</p>
              <p className="font-semibold text-gray-800">12 pt</p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-700">1.5</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Line Spacing</p>
              <p className="font-semibold text-gray-800">1.5 lines</p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-lg font-bold text-orange-700">APA</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Citation Style</p>
              <p className="font-semibold text-gray-800">APA 7th Edition</p>
            </div>
          </div>
        </section>

        {/* Plagiarism Policy */}
        <section className="bg-red-50 border border-red-200 rounded-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaExclamationTriangle className="text-3xl text-red-600" />
            <h2 className="text-2xl font-bold text-red-800">
              Plagiarism Policy
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-red-700">
              All submissions are checked using plagiarism detection software
              before the review process.
            </p>
            <div className="flex items-center gap-4 p-4 bg-white rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-red-600">15-20%</p>
                <p className="text-sm text-gray-600">Maximum Similarity</p>
              </div>
              <div className="border-l border-gray-300 pl-4">
                <p className="text-gray-700">
                  Manuscripts exceeding this threshold may be rejected or
                  returned for revision. Self-plagiarism is also monitored.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Submission Process */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUpload className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Submission Process
            </h2>
          </div>
          <p className="text-gray-700 mb-6">
            Online submission through the journal system. Follow these steps:
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 transition">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUsers className="text-2xl text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Step 1</h3>
              <p className="text-gray-600">Register for an account</p>
            </div>
            <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 transition">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUserTie className="text-2xl text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Step 2</h3>
              <p className="text-gray-600">Log in to your dashboard</p>
            </div>
            <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 transition">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUpload className="text-2xl text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Step 3</h3>
              <p className="text-gray-600">Submit your manuscript</p>
            </div>
          </div>
        </section>

        {/* ==================== EDITORIAL BOARD SECTION ==================== */}

        <div className="border-t-4 border-green-600 my-12"></div>

        <div className="flex items-center gap-3 mb-8">
          <FaUsers className="text-4xl text-green-600" />
          <h2 className="text-3xl font-bold text-gray-900">Editorial Board</h2>
        </div>

        {/* Editor-in-Chief */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUserTie className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Editor-in-Chief
            </h2>
          </div>
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-32 h-32 bg-gradient-to-br from-green-500 to-green-700 rounded-full flex items-center justify-center shadow-lg">
              <FaUserTie className="text-5xl text-white" />
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {editorInChief.name}
              </h3>
              <p className="text-gray-600 mb-1">{editorInChief.affiliation}</p>
              <p className="text-gray-600 mb-1">{editorInChief.institution}</p>
              <p className="text-gray-500 mb-3">{editorInChief.country}</p>
              <a
                href={`mailto:${editorInChief.email}`}
                className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium"
              >
                <FaEnvelope />
                {editorInChief.email}
              </a>
            </div>
          </div>
        </section>

        {/* Associate Editors */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUserGraduate className="text-3xl text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Associate Editors
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {associateEditors.map((editor, index) => (
              <div
                key={index}
                className="text-center p-6 bg-gray-50 rounded-xl hover:shadow-md transition"
              >
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaUserGraduate className="text-3xl text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  {editor.name}
                </h3>
                <p className="text-gray-600 text-sm">{editor.affiliation}</p>
                <p className="text-gray-500 text-sm">{editor.institution}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Editorial Board Members */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUsers className="text-3xl text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Editorial Board Members
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {editorialBoardMembers.map((member, index) => (
              <div
                key={index}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <h3 className="font-semibold text-gray-900 mb-1">
                  {member.name}
                </h3>
                <div className="flex items-center gap-1 text-gray-600 text-sm mb-1">
                  <FaUniversity className="flex-shrink-0" />
                  <span>{member.institution}</span>
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <FaGlobe className="flex-shrink-0" />
                  <span>{member.country}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Reviewer Panel */}
        <section className="bg-white rounded-xl shadow-md p-8">
          <div className="flex items-center gap-3 mb-6">
            <FaHandshake className="text-3xl text-teal-600" />
            <h2 className="text-2xl font-bold text-gray-900">Reviewer Panel</h2>
          </div>
          <p className="text-gray-700 mb-6">
            The journal is supported by experienced reviewers from academic and
            research institutions worldwide. Our reviewers are experts in their
            respective fields and play a crucial role in maintaining the quality
            and integrity of published research.
          </p>
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-6">
            <h3 className="font-semibold text-teal-800 mb-3">
              Interested in becoming a reviewer?
            </h3>
            <p className="text-teal-700">
              We welcome applications from researchers and academics who wish to
              contribute to the peer review process. Reviewers gain recognition
              and contribute to advancing scientific knowledge.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
