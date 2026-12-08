import ThemeToggle from './ThemeToggle';

export default function AuthLayout({ subtitle, children, footer }) {
  return (
    <div className="relative min-h-screen bg-canvas flex items-center justify-center p-4">
      <ThemeToggle className="absolute top-4 right-4" />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 h-11 w-11 rounded-xl bg-brand flex items-center justify-center">
            <span className="text-white font-extrabold text-lg tracking-tight">QD</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-fg">
            QA Daily
          </h1>
          {subtitle && <p className="text-muted mt-2">{subtitle}</p>}
        </div>

        <div className="card p-6 sm:p-8">{children}</div>

        {footer && <div className="text-center mt-5">{footer}</div>}
      </div>
    </div>
  );
}
