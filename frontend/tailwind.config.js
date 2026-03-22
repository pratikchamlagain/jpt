/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { jakarta: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"] },
      colors: {
        orange: { DEFAULT: "#ff6b35", light: "#f7931e" },
      },
      backgroundImage: {
        "app-gradient":  "linear-gradient(160deg,#3b1fa8 0%,#6b3fa6 38%,#c0606a 75%,#e08060 100%)",
        "btn-orange":    "linear-gradient(135deg,#ff6b35,#f7931e)",
        "modal-dark":    "linear-gradient(145deg,#2a1f4f,#1e1540)",
        "notif-dark":    "linear-gradient(145deg,#22174f,#1a1040)",
      },
      keyframes: {
        slideUp:   { "0%": { transform: "translateY(24px)", opacity: 0 }, "100%": { transform: "translateY(0)", opacity: 1 } },
        fadeIn:    { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        toastIn:   { "0%": { opacity: 0, transform: "translateX(-50%) translateY(10px)" }, "15%": { opacity: 1, transform: "translateX(-50%) translateY(0)" }, "80%": { opacity: 1 }, "100%": { opacity: 0 } },
        pulse2:    { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.4 } },
      },
      animation: {
        "slide-up": "slideUp 0.22s ease forwards",
        "fade-in":  "fadeIn 0.18s ease forwards",
        "toast":    "toastIn 3s ease forwards",
        "pulse2":   "pulse2 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
