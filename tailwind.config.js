/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef5fb', 100: '#d9e8f5', 200: '#b3d0ea', 500: '#2c6fa8', 600: '#1f5a8e',
          700: '#174a76', 800: '#12304a', 900: '#0c2236',
        },
        sun: { DEFAULT: '#f6b92b', deep: '#e2991a' },
      },
    },
  },
  plugins: [],
};
