/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          blue: "#00f0ff",
          purple: "#bd00ff",
          pink: "#ff007f",
          green: "#39ff14",
          gold: "#ffbd39",
          dark: "#050614",
          darker: "#02020a",
          card: "rgba(10, 11, 30, 0.65)",
          border: "rgba(0, 240, 255, 0.2)",
        }
      },
      fontFamily: {
        orbitron: ["Orbitron", "sans-serif"],
        space: ["Space Grotesk", "sans-serif"],
        exo: ["Exo 2", "sans-serif"],
      },
      boxShadow: {
        'neon-blue': '0 0 10px rgba(0, 240, 255, 0.5), 0 0 20px rgba(0, 240, 255, 0.2)',
        'neon-purple': '0 0 10px rgba(189, 0, 255, 0.5), 0 0 20px rgba(189, 0, 255, 0.2)',
        'neon-gold': '0 0 10px rgba(255, 189, 57, 0.5), 0 0 20px rgba(255, 189, 57, 0.2)',
        'neon-pink': '0 0 10px rgba(255, 0, 127, 0.5), 0 0 20px rgba(255, 0, 127, 0.2)',
      },
      backgroundImage: {
        'cyber-gradient': 'linear-gradient(135deg, #050614 0%, #0a0b1e 50%, #02020a 100%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)',
      }
    },
  },
  plugins: [],
}
