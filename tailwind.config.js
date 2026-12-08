/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Surfaces (darkest → lightest)
        canvas: '#0A0D13',
        surface: '#10141C',
        elevated: '#161B25',
        raised: '#1D2330',
        // Borders
        line: '#262E3C',
        'line-strong': '#343E50',
        // Text
        fg: '#E8ECF4',
        muted: '#8C97AA',
        subtle: '#5F6A7D',
        // Brand
        brand: {
          DEFAULT: '#7B7BFF',
          strong: '#6363F0',
          soft: '#A3A3FF',
        },
        'brand-2': '#A65EFF',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,.25), 0 0 0 1px rgba(255,255,255,.02) inset',
        lift: '0 12px 32px -12px rgba(0,0,0,.6), 0 0 0 1px rgba(123,123,255,.35)',
        glow: '0 8px 24px -8px rgba(123,123,255,.55)',
        pop: '0 24px 64px -16px rgba(0,0,0,.75)',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'slide-up': {
          from: { opacity: 0, transform: 'translateY(12px) scale(.98)' },
          to: { opacity: 1, transform: 'translateY(0) scale(1)' },
        },
        'slide-in-left': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
        'toast-in': {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-in': 'fade-in .18s ease-out',
        'slide-up': 'slide-up .22s cubic-bezier(.2,.8,.2,1)',
        'slide-in-left': 'slide-in-left .22s cubic-bezier(.2,.8,.2,1)',
        'toast-in': 'toast-in .2s ease-out',
        shimmer: 'shimmer 1.6s infinite',
      },
      screens: {
        '3xl': '1920px',
      },
    },
  },
  plugins: [],
}
