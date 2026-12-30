import {
  FaGlobe,
  FaUniversity,
  FaUserGraduate,
  FaUserTie,
  FaUsers,
} from "react-icons/fa";
import { getFileUrl } from "../../api/public.api";

export default function EditorialBoardSection({ staffInfo }) {
  return (
    <>
        {/* ==================== EDITORIAL BOARD SECTION ==================== */}

        <div
          id="editorial-board"
          className="border-t-4 border-burgundy my-12"
        ></div>

        <div className="flex items-center gap-3 mb-8">
          <FaUsers className="text-4xl text-navy" />
          <h2 className="text-3xl font-semibold font-serif text-navy">
            Editorial Board
          </h2>
        </div>

        {/* Editor-in-Chief */}
        <section className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8 max-w-md mx-auto">
          <div className="flex items-center justify-center gap-3 mb-6">
            <FaUserTie className="text-3xl text-navy" />
            <h2 className="text-2xl font-semibold text-navy">
              Editor-in-Chief
            </h2>
          </div>

          {staffInfo.admin ? (
            <div className="flex flex-col items-center text-center py-4">
              {staffInfo.admin.profileImage ? (
                <img
                  src={getFileUrl(staffInfo.admin.profileImage)}
                  alt={staffInfo.admin.name}
                  className="w-32 h-32 rounded-full object-cover shadow-none mb-4"
                />
              ) : (
                <div className="w-32 h-32 bg-navy rounded-full flex items-center justify-center shadow-none mb-4">
                  <FaUserTie className="text-5xl text-white" />
                </div>
              )}
              <h3 className="text-2xl font-semibold text-navy mb-2">
                {staffInfo.admin.name}
              </h3>
              {staffInfo.admin.organization && (
                <p className="text-muted">{staffInfo.admin.organization}</p>
              )}
            </div>
          ) : (
            <p className="text-muted text-center py-8">
              Editor-in-Chief information not available
            </p>
          )}
        </section>

        {/* Associate Editors */}
        <section
          id="associate-editors"
          className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaUserGraduate className="text-3xl text-navy" />
            <h2 className="text-2xl font-semibold text-navy">
              Associate Editors
            </h2>
          </div>
          {staffInfo.editors && staffInfo.editors.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {staffInfo.editors.map((editor, index) => (
                <div
                  key={index}
                  className="text-center p-5 sm:p-6 bg-paper rounded-lg hover:shadow-none transition"
                >
                  {editor.profileImage ? (
                    <img
                      src={getFileUrl(editor.profileImage)}
                      alt={editor.name}
                      className="w-20 h-20 rounded-full object-cover mx-auto mb-4"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-navy-soft rounded-full flex items-center justify-center mx-auto mb-4">
                      <FaUserGraduate className="text-3xl text-navy" />
                    </div>
                  )}
                  <h3 className="font-semibold text-navy mb-1">
                    {editor.name}
                  </h3>
                  {editor.organization && (
                    <p className="text-muted text-sm">
                      {editor.organization}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted text-center py-8">
              No associate editors currently assigned
            </p>
          )}
        </section>

        {/* Editorial Board Members
        <section className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUsers className="text-3xl text-violet" />
            <h2 className="text-2xl font-semibold text-navy">
              Editorial Board Members
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {editorialBoardMembers.map((member, index) => (
              <div
                key={index}
                className="p-4 bg-paper rounded-lg hover:bg-navy-soft transition"
              >
                <h3 className="font-semibold text-navy mb-1">
                  {member.name}
                </h3>
                <div className="flex items-center gap-1 text-muted text-sm mb-1">
                  <FaUniversity className="flex-shrink-0" />
                  <span>{member.institution}</span>
                </div>
                <div className="flex items-center gap-1 text-muted text-sm">
                  <FaGlobe className="flex-shrink-0" />
                  <span>{member.country}</span>
                </div>
              </div>
            ))}
          </div>
        </section> */}
    </>
  );
}
