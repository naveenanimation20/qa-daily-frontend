import ThemeToggle from './ThemeToggle';
import LogoMark from './LogoMark';

export default function AuthLayout({ subtitle, children, footer }) {
  return (
    <div className="relative min-h-screen bg-canvas flex items-center justify-center p-4">
      <ThemeToggle className="absolute top-4 right-4" />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <LogoMark size={52} className="mx-auto mb-5" />
          <p className="dateline">The daily paper for testers</p>
          <h1 className="mt-2 font-display text-5xl font-semibold tracking-tight text-fg">
            QA <span className="italic font-medium text-brand">Daily</span>
          </h1>
          <div className="mx-auto mt-4 flex max-w-[220px] items-center gap-3">
            <span className="h-px flex-1 bg-line-strong" />
            <span className="h-1.5 w-1.5 rotate-45 bg-brand" />
            <span className="h-px flex-1 bg-line-strong" />
          </div>
          {subtitle && <p className="text-muted mt-4">{subtitle}</p>}
        </div>

        <div className="card p-6 sm:p-8">{children}</div>

        {footer && <div className="text-center mt-5">{footer}</div>}
      </div>
    </div>
  );
}
