/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f4f9',
          100: '#e0e9f3',
          200: '#c1d3e7',
          300: '#a2bde1',
          400: '#6896d2',
          500: '#1e40af',
          600: '#1e3a8a',
          700: '#1a2e6f',
          800: '#0f1f4d',
          900: '#0a1626',
          950: '#050d1a',
        },
        navy: {
          50: '#f8fafc',
          100: '#e8eef5',
          200: '#d1ddeb',
          300: '#b9cce1',
          400: '#7fa3c3',
          500: '#0f172a',
          600: '#0c1425',
          700: '#09101f',
          800: '#060c19',
          900: '#030612',
        },
        lab: {
          gold: '#d97706',    // Scientific gold details
          amber: '#f59e0b',   // Alerts / Warning
          emerald: '#10b981', // Growth / Bullish
          rose: '#f43f5e',    // Risk / Bearish
          dark: '#1e293b',    // Slate dark texts
          bg: '#ffffff',      // Professional white background
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
        mono: ['SFMono-Regular', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'float-medium': 'float 5s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}
