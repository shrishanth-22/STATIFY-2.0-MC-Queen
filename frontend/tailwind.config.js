/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cricket: {
          light: '#2ecc71',
          DEFAULT: '#27ae60',
          dark: '#1e824c',
        },
        navy: {
          light: '#2c3e50',
          DEFAULT: '#1a252f',
          dark: '#0f171e',
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
