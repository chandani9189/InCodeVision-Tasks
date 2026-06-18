/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg:  '#1E1B2E',
        bg2: '#252238',
        bg3: '#2D2845',
        nav: '#16132A',
        acc: '#7C5CBF',
      }
    },
  },
  plugins: [],
}