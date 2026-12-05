/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        "mainblue": "#1e304e", // gris personalizado
        "tomato": "#FF6347",    // color "tomato"
      },
    },
  },
  plugins: [],
}
