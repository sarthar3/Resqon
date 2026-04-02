/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#020817",
        accent: "#ff5a3c",
        accent2: "#ff8a5b",
      },
      boxShadow: {
        glow: "0 0 25px rgba(255,90,60,0.35)",
      }
    },
  },
  plugins: [],
}