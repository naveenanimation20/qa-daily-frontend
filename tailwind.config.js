/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'daily-dark': {
          bg: '#0E1217',
          surface: '#161B22',
          border: '#21262D',
          'border-hover': '#30363D',
          text: '#E1E7EF',
          'text-secondary': '#7D8590',
          primary: '#667eea',
          'primary-dark': '#764ba2',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      gridTemplateColumns: {
        // Custom grid for ultra-wide screens
        '6': 'repeat(6, minmax(0, 1fr))',
      },
      screens: {
        '3xl': '1920px',  // Ultra-wide for 6 columns
      }
    },
  },
  plugins: [],
}