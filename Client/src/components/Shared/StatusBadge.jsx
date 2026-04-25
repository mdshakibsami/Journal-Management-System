const StatusBadge = ({ status }) => {
  const statusColors = {
    submitted: "bg-blue-100 text-blue-800",
    editor_assigned: "bg-purple-100 text-purple-800",
    under_review: "bg-yellow-100 text-yellow-800",
    revision_required: "bg-orange-100 text-orange-800",
    revised: "bg-cyan-100 text-cyan-800",
    accepted: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
    published: "bg-emerald-100 text-emerald-800",
  };

  const statusLabels = {
    submitted: "Submitted",
    editor_assigned: "Editor Assigned",
    under_review: "Under Review",
    revision_required: "Revision Required",
    revised: "Revised",
    accepted: "Accepted",
    rejected: "Rejected",
    published: "Published",
  };

  const colorClass = statusColors[status] || "bg-gray-100 text-gray-800";
  const label = statusLabels[status] || status;

  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${colorClass}`}>
      {label}
    </span>
  );
};

export default StatusBadge;
