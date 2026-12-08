export default function AuthLayout({ subtitle, children, footer }) {
  return (
    <div className="relative min-h-screen bg-canvas flex items-center justify-center p-4 overflow-hidden">
      {/* Ambient glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[480px] w-[720px] rounded-full bg-brand/20 blur-[120px]" />
        <div className="absolute bottom-[-200px] right-[-100px] h-[400px] w-[400px] rounded-full bg-brand-2/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-gradient-to-br from-brand to-brand-2 flex items-center justify-center shadow-glow">
            <span className="text-white font-extrabold text-lg tracking-tight">QD</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-fg">
            QA <span className="text-gradient">Daily</span>
          </h1>
          {subtitle && <p className="text-muted mt-2">{subtitle}</p>}
        </div>

        <div className="card p-6 sm:p-8 bg-surface/90 backdrop-blur shadow-pop">{children}</div>

        {footer && <div className="text-center mt-5">{footer}</div>}
      </div>
    </div>
  );
}
