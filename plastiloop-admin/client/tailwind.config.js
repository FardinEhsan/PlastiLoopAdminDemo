/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: { brand: { 50: '#f1f7f3', 100: '#dcece2', 200: '#b8d9c5', 500: '#2f8f5b', 600: '#1f7347', 700: '#165a37', 800: '#114a2e', 900: '#0b3320' } },
    },
  },
  plugins: [],
};
