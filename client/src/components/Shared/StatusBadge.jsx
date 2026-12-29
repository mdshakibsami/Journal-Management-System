import {
  ARTICLE_STATUS_LABELS,
  ARTICLE_STATUS_STYLES,
} from "../../constants/articleStatus";

const StatusBadge = ({ status }) => {
  const style = ARTICLE_STATUS_STYLES[status] || "border-line bg-paper text-navy";
  const label = ARTICLE_STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] ${style}`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current opacity-70"
      />
      {label}
    </span>
  );
};

export default StatusBadge;
