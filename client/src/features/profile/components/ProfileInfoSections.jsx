import {
  FaCalendar,
  FaClock,
  FaEnvelope,
  FaLock,
  FaUser,
  FaUserPlus,
} from "react-icons/fa";
import { FiExternalLink } from "react-icons/fi";
import { SiGooglescholar, SiLinkedin, SiResearchgate } from "react-icons/si";
import { BsGlobe } from "react-icons/bs";

const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const formatDateTime = (dateString) =>
  new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const socialLinks = [
  {
    key: "googleScholar",
    label: "Google Scholar",
    icon: <SiGooglescholar className="w-5 h-5" />,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: <SiLinkedin className="w-5 h-5" />,
  },
  {
    key: "researchGate",
    label: "ResearchGate",
    icon: <SiResearchgate className="w-5 h-5" />,
  },
  {
    key: "personalWebsite",
    label: "Personal Website",
    icon: <BsGlobe className="w-5 h-5" />,
  },
];

function RoleRequestStatus({ roleRequest }) {
  if (!roleRequest) return null;

  return (
    <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
      <h2 className="text-xl font-semibold text-navy mb-4">
        Role Request Status
      </h2>
      <div
        className={`p-4 rounded-lg border-2 ${
          roleRequest.status === "pending"
            ? "bg-warning-soft border-warning-line"
            : roleRequest.status === "approved"
              ? "bg-navy-soft border-hairline"
              : "bg-burgundy-soft border-burgundy-line"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-lg font-semibold capitalize">
            {roleRequest.requestedRole}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
              roleRequest.status === "pending"
                ? "border-warning-line bg-warning-soft text-warning"
                : roleRequest.status === "approved"
                  ? "border-success-line bg-success-soft text-success"
                  : "border-burgundy-line bg-burgundy-soft text-burgundy"
            }`}
          >
            {roleRequest.status}
          </span>
        </div>
        {roleRequest.reason && (
          <p className="text-sm text-ink mt-2">
            <span className="font-medium">Reason:</span> {roleRequest.reason}
          </p>
        )}
        <p className="text-xs text-muted mt-2">
          Requested on {formatDate(roleRequest.requestedAt)}
        </p>
        {roleRequest.reviewedAt && (
          <p className="text-xs text-muted">
            Reviewed on {formatDate(roleRequest.reviewedAt)}
          </p>
        )}
      </div>
    </div>
  );
}

export default function ProfileInfoSections({
  profile,
  onOpenPassword,
  onOpenRoleRequest,
}) {
  const hasSocialLinks =
    profile.socialLinks && Object.values(profile.socialLinks).some(Boolean);

  return (
    <>
      {profile.bio && (
        <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-navy mb-4">About</h2>
          <p className="text-ink text-justify font-semibold leading-relaxed">
            {profile.bio}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {profile.expertise?.length > 0 && (
            <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
              <h2 className="text-xl font-semibold text-navy mb-4">
                Areas of Expertise
              </h2>
              <div className="flex flex-wrap gap-2">
                {profile.expertise.map((skill) => (
                  <span
                    key={skill}
                    className="badge badge-lg bg-navy-soft text-navy border-hairline"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(profile.organization || profile.ORCID) && (
            <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
              <h2 className="text-xl font-semibold text-navy mb-4 flex items-center gap-2">
                <FaUser className="text-navy" />
                Professional Information
              </h2>
              <div className="space-y-3">
                {profile.organization && (
                  <div>
                    <p className="text-sm text-muted">Organization</p>
                    <p className="text-navy font-medium">
                      {profile.organization}
                    </p>
                  </div>
                )}
                {profile.ORCID && (
                  <div>
                    <p className="text-sm text-muted">ORCID</p>
                    <p className="text-navy font-medium">{profile.ORCID}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-navy mb-4">
              Account Activity
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 text-sm text-muted mb-1">
                  <FaCalendar className="w-4 h-4" />
                  <span>Member Since</span>
                </div>
                <p className="text-navy font-medium ml-6">
                  {formatDate(profile.createdAt)}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm text-muted mb-1">
                  <FaClock className="w-4 h-4" />
                  <span>Last Login</span>
                </div>
                <p className="text-navy font-medium ml-6">
                  {formatDateTime(profile.lastLogin)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {hasSocialLinks && (
            <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
              <h2 className="text-xl font-semibold text-navy mb-4">
                Social & Research Links
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {socialLinks
                  .filter(({ key }) => profile.socialLinks?.[key])
                  .map(({ key, label, icon }) => (
                    <a
                      key={key}
                      href={profile.socialLinks[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-md border border-hairline hover:border-navy hover:bg-navy-soft transition"
                    >
                      {icon}
                      <span className="text-ink font-medium">{label}</span>
                      <FiExternalLink className="ml-auto text-muted/70" />
                    </a>
                  ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-navy mb-4 flex items-center gap-2">
              <FaEnvelope className="text-navy" />
              Contact Information
            </h2>
            <div className="flex items-center gap-3 text-ink">
              <FaEnvelope className="text-muted/70 w-5 h-5" />
              <span>{profile.email}</span>
            </div>
          </div>

          <RoleRequestStatus roleRequest={profile.roleRequest} />

          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-navy mb-4">
              Account Actions
            </h2>
            <div className="space-y-3">
              <button
                onClick={onOpenPassword}
                className="btn btn-outline border-burgundy text-navy hover:bg-navy-soft w-full justify-start"
              >
                <FaLock className="w-4 h-4" />
                Change Password
              </button>
              <button
                onClick={onOpenRoleRequest}
                className="btn btn-outline border-burgundy text-navy hover:bg-navy-soft w-full justify-start"
              >
                <FaUserPlus className="w-4 h-4" />
                Request Role Change
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
