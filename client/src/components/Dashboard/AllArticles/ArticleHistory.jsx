export default function ArticleHistory({ history = [] }) {
  if (!history.length) return null;

  return (
    <div className="p-5 sm:p-6 bg-paper border-t border-hairline">
      <h3 className="text-lg font-semibold text-navy mb-4">
        Article History
      </h3>
      <div className="space-y-3">
        {history.map((entry, index) => (
          <div key={`${entry.date}-${index}`} className="flex gap-3">
            <div className="w-2 h-2 bg-navy rounded-full mt-2" />
            <div>
              <p className="font-medium text-navy">{entry.action}</p>
              <p className="text-sm text-muted">{entry.comment}</p>
              <p className="text-xs text-muted mt-1">
                {new Date(entry.date).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
