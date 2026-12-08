import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import toast from '../../utils/toast';

const STYLES = {
  success: { icon: CheckCircle2, cls: 'text-emerald-400' },
  error: { icon: AlertCircle, cls: 'text-red-400' },
  info: { icon: Info, cls: 'text-brand-soft' },
};

export default function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(
    () =>
      toast.subscribe((t) => {
        setItems((prev) => [...prev.slice(-3), t]);
        setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), t.duration);
      }),
    []
  );

  const dismiss = (id) => setItems((prev) => prev.filter((x) => x.id !== id));

  return (
    <div
      aria-live="polite"
      className="fixed z-[11000] bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:right-4 sm:translate-x-0 flex flex-col gap-2 w-[calc(100%-2rem)] sm:w-auto sm:max-w-sm pointer-events-none"
    >
      {items.map((t) => {
        const { icon: Icon, cls } = STYLES[t.type] || STYLES.info;
        return (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-elevated/95 backdrop-blur px-4 py-3 shadow-pop animate-toast-in"
          >
            <Icon size={18} className={`${cls} mt-0.5 flex-shrink-0`} />
            <p className="text-sm text-fg flex-1">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="text-subtle hover:text-fg" aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
