/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172026",
        line: "#d9e2e7",
        mint: "#0f8f72",
        coral: "#c8553d"
      }
    }
  },
  plugins: []
};

