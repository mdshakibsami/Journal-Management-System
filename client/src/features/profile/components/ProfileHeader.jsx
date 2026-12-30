import { useRef } from "react";
import { FaCamera, FaCheckCircle } from "react-icons/fa";
import { FiEdit2 } from "react-icons/fi";
import profileCover from "../../../assets/about.jpg";

export default function ProfileHeader({
  profile,
  avatarUrl,
  onEdit,
  onUploadPicture,
  showAlert,
}) {
  const fileInputRef = useRef(null);

  const handlePictureChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);
    const result = await onUploadPicture(formData);
    if (result.success) {
      showAlert({
        type: "success",
        title: "Picture Updated",
        message: "Your profile picture has been updated successfully",
      });
    } else {
      showAlert({
        type: "error",
        title: "Upload Failed",
        message: result.message || "Failed to upload picture",
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-none border border-hairline overflow-hidden">
      <div className="relative h-32 md:h-40">
        <img
          src={profileCover}
          alt="Profile cover"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="px-4 md:px-8 py-2 mt-2 md:pt-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col items-center sm:flex-row sm:items-end gap-4 md:-mt-20 w-full sm:w-auto">
            <div className="relative flex-shrink-0">
              <div className="w-32 h-32 md:w-36 md:h-36 rounded-full border-4 border-white shadow-none overflow-hidden bg-hairline">
                {profile.profileImage ? (
                  <img
                    src={avatarUrl}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-navy-soft text-navy text-4xl md:text-5xl font-semibold">
                    {profile.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-1 right-1 bg-navy hover:bg-navy-hover text-white p-2.5 rounded-full shadow-none transition"
                title="Change profile picture"
              >
                <FaCamera className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePictureChange}
                className="hidden"
              />
            </div>
            <div className="text-center sm:text-left sm:pb-2">
              <h1 className="text-2xl mt-20 md:text-3xl font-semibold font-serif text-navy flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                {profile.name}
                {profile.isVerified && (
                  <span className="inline-flex mt-1 items-center gap-1 px-2.5 py-1 rounded-full bg-navy-soft text-navy text-sm font-medium whitespace-nowrap">
                    <FaCheckCircle className="w-4 h-4" />
                    Verified
                  </span>
                )}
              </h1>
              <div className="flex gap-2">
                <span className="badge mt-1 badge-lg bg-navy text-white border-none capitalize">
                  {profile.role}
                </span>
                <p className="text-muted mt-1 text-base">
                  @{profile.username}
                </p>
              </div>
              {profile.isBanned && (
                <div className="mt-2 flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                  <span className="inline-flex items-center rounded-full border border-burgundy-line bg-burgundy-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-burgundy">
                    Banned
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap justify-center md:justify-end gap-2 w-full sm:w-auto sm:pb-2">
            <button
              onClick={onEdit}
              className="btn bg-navy hover:bg-navy-hover text-white border-none btn-sm md:btn-md"
            >
              <FiEdit2 className="w-4 h-4" />
              Update Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
