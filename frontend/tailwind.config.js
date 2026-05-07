export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        jungle: "#11563a",
        mint: "#69dc58",
        sage: "#dff1e9",
        ink: "#0c2017",
        cream: "#fff8ea",
        honey: "#ffbd69"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(17, 86, 58, 0.16)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
