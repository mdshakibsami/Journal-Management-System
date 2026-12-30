import { unwrapApiData } from "../../utils/apiResponse.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { FaUserTie } from "react-icons/fa";
import { getFileUrl, getStaffInfo } from "../../api/public.api";

const getInitials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

const localPortraits = {
  "Prof. Dr. A. K. M. Rahman": "/editorial-board/editor-in-chief.jpg",
  "Dr. Farhana Yasmin": "/editorial-board/editor-farhana-yasmin.jpg",
  "Dr. Md. Tanvir Hasan": "/editorial-board/editor-tanvir-hasan.jpg",
  "Dr. Nusrat Jahan": "/editorial-board/editor-nusrat-jahan.jpg",
};

const fallbackPortraits = [
  "/editorial-board/editor-in-chief.jpg",
  "/editorial-board/editor-farhana-yasmin.jpg",
  "/editorial-board/editor-tanvir-hasan.jpg",
  "/editorial-board/editor-nusrat-jahan.jpg",
];

const getPortrait = (member, index) =>
  localPortraits[member.name] ||
  fallbackPortraits[index] ||
  (member.profileImage ? getFileUrl(member.profileImage) : "");

export default function EditorialBoardPreview() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadStaff = async () => {
      try {
        const response = await getStaffInfo();
        const data = unwrapApiData(response, {});
        const preview = [];

        if (data.admin) {
          preview.push({ ...data.admin, displayRole: "Editor-in-Chief" });
        }

        (data.editors || []).forEach((editor) => {
          if (preview.length < 4) {
            preview.push({ ...editor, displayRole: "Editor" });
          }
        });

        if (active) setMembers(preview);
      } catch {
        if (active) setMembers([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStaff();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-b border-hairline bg-paper py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
              Leadership &amp; Scholarship
            </p>
            <h2 className="font-serif text-3xl font-semibold text-navy md:text-4xl">
              Editorial Board
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Distinguished scholars guiding the journal’s editorial standards
              and peer-review process.
            </p>
          </div>
          <Link
            to="/about-journal#editorial-board"
            className="inline-flex items-center gap-2 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
          >
            View Full Editorial Board <FiArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-lg border border-hairline bg-white p-6"
              >
                <div className="mx-auto mb-4 h-20 w-20 animate-pulse rounded-full bg-paper" />
                <div className="mx-auto h-3 w-24 animate-pulse rounded bg-paper" />
                <div className="mx-auto mt-3 h-5 w-40 animate-pulse rounded bg-paper" />
                <div className="mx-auto mt-3 h-3 w-32 animate-pulse rounded bg-paper" />
              </div>
            ))}
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-lg border border-hairline bg-white px-6 py-12 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-paper">
              <FaUserTie className="h-5 w-5 text-muted/60" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-navy">
              Editorial board information
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              Editorial leadership details will be published here soon. Visit
              the About page for the full journal overview.
            </p>
            <Link
              to="/about-journal#editorial-board"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
            >
              View journal information <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {members.map((member, index) => {
              const portrait = getPortrait(member, index);
              return (
              <article
                key={member._id || member.name}
                className="rounded-lg border border-hairline bg-white p-6 text-center"
              >
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-hairline bg-paper">
                  {portrait ? (
                    <img
                      src={portrait}
                      alt={member.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-serif text-2xl font-semibold text-navy">
                      {getInitials(member.name)}
                    </span>
                  )}
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-burgundy">
                  {member.displayRole}
                </p>
                <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-navy">
                  {member.name}
                </h3>
                <p className="mx-auto mt-2 line-clamp-2 max-w-[220px] text-sm leading-snug text-muted">
                  {member.organization || "Affiliation not listed"}
                </p>
              </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
