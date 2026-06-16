/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1E1220",
        line: "#E7D4E2",
        fog: "#EAFBFF",
        care: {
          blue: "#720052",
          teal: "#9BE8FF",
          green: "#720052",
          amber: "#B66A00",
          red: "#B42318",
          lime: "#9BE8FF",
          purple: "#720052",
          wine: "#720052",
          wineDark: "#56003E",
          sky: "#EAFBFF"
        }
      },
      boxShadow: {
        soft: "0 14px 40px rgba(114, 0, 82, 0.10)"
      }
    },
  },
  plugins: [],
};
