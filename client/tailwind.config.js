/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#ff823c',
          DEFAULT: '#ff5c00', // vibrant food-accent orange
          dark: '#e04f00',
        },
        darkBg: {
          light: '#2d3748',
          DEFAULT: '#1a202c',
          dark: '#0f172a',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
