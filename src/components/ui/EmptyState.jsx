import { AlertTriangle, Bookmark, Search, Inbox, FileQuestion } from 'lucide-react';

const ICONS = { alert: AlertTriangle, bookmark: Bookmark, search: Search, inbox: Inbox, missing: FileQuestion };

export default function EmptyState({ icon = 'inbox', title, description, action }) {
  const Icon = ICONS[icon] || Inbox;
  return (
    <div className="flex flex-col items-center text-center py-16 sm:py-24 px-4 animate-fade-in">
      <div className="h-14 w-14 rounded-2xl bg-brand-tint text-brand flex items-center justify-center mb-5">
        <Icon size={26} strokeWidth={1.75} />
      </div>
      <h2 className="headline text-2xl font-semibold mb-2">{title}</h2>
      {description && <p className="text-sm text-muted max-w-sm">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
