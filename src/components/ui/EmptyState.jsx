export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center text-center py-16 sm:py-24 px-4 animate-fade-in">
      <div className="h-16 w-16 rounded-2xl bg-elevated border border-line flex items-center justify-center text-3xl mb-5">
        {icon}
      </div>
      <h2 className="text-lg sm:text-xl font-semibold text-fg mb-1.5">{title}</h2>
      {description && <p className="text-sm text-muted max-w-sm">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
