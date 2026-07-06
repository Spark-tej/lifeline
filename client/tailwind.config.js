/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        crimson: {
          50: "#FDECEF",
          100: "#FAD4DA",
          500: "#C81E3A",
          600: "#A8172F",
          700: "#8A1226",
        },
        ink: "#1F2937",
      },
      fontFamily: {
        display: ["Poppins", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
