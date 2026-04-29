import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        radar: {
          bg: '#0D1B1E',
          surface: '#1B2B36',
          gold: '#D4A843',
          warmwhite: '#F0EDE5',
          muted: '#C4B8A8',
          bullish: '#22C55E',
          bearish: '#EF4444',
          neutral: '#EAB308',
          border: '#2A3A44',
        },
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        body: ['Source Serif 4', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
