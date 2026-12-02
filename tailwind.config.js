/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#07060d',
          900: '#0d0b18',
          800: '#141126',
          700: '#1d1836',
          600: '#2a2249',
        },
        gold: {
          300: '#ffe6a3',
          400: '#fcd66b',
          500: '#f5b93c',
          600: '#d99a1c',
        },
        arcane: {
          300: '#c4a5ff',
          400: '#a67cff',
          500: '#8b5cf6',
          600: '#7233e8',
        },
        blood: {
          300: '#ff9d9d',
          400: '#ff6b6b',
          500: '#ef4444',
          600: '#c62f2f',
        },
      },
      fontFamily: {
        display: ['Impact', 'Haettenschweiler', '"Arial Black"', '"Segoe UI Black"', 'sans-serif'],
        body: [
          '"Segoe UI"',
          'system-ui',
          '-apple-system',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        'glow-gold': '0 0 24px rgba(245, 185, 60, 0.45)',
        'glow-arcane': '0 0 28px rgba(139, 92, 246, 0.5)',
        'glow-blood': '0 0 26px rgba(239, 68, 68, 0.45)',
      },
      keyframes: {
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.72' },
        },
        drift: {
          '0%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
          '100%': { transform: 'translateY(0px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        flicker: 'flicker 3.5s ease-in-out infinite',
        drift: 'drift 6s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
      },
    },
  },
  plugins: [],
};
