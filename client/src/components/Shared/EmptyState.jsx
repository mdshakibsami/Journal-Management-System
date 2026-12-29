const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="rounded-lg border border-hairline bg-white px-6 py-14 text-center">
      {Icon && (
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-paper">
          <Icon className="h-6 w-6 text-muted/60" />
        </div>
      )}
      <h3 className="mb-1.5 font-serif text-xl font-semibold text-navy">{title}</h3>
      {description && <p className="mx-auto max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

export default EmptyState;
