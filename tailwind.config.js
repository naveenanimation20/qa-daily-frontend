/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Surfaces: page background → cards → subtle fills
        canvas: '#F5F7FA',
        surface: '#FFFFFF',
        elevated: '#F2F4F7',
        raised: '#E9EDF2',
        // Borders
        line: '#E3E7ED',
        'line-strong': '#CDD4DD',
        // Text
        fg: '#0F172A',
        muted: '#4B5565',
        subtle: '#8A94A6',
        // Brand (solid blue, no gradients)
        brand: {
          DEFAULT: '#1D5BD8',
          strong: '#174BB5',
          soft: '#1D5BD8',
          tint: '#EAF1FD',
        },
        'brand-2': '#1D5BD8',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.04)',
        lift: '0 4px 16px -4px rgba(16,24,40,.10), 0 2px 4px -2px rgba(16,24,40,.06)',
        glow: 'none',
        pop: '0 12px 32px -8px rgba(16,24,40,.18), 0 4px 8px -4px rgba(16,24,40,.06)',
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
