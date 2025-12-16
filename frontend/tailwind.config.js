/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#0f0518', /* Deep Void */
        surface: '#180a29',    /* Surface Violet */
        border: '#361b54',     /* Border Violet */
        brand: {
          cyan: '#00f0ff',     /* Cyber Cyan */
          pink: '#ff0055',     /* Retro Pink */
          purple: '#7000ff',   /* Deep Neon Purple */
          yellow: '#ffe600',   /* Warning Yellow */
        }
      },
      fontFamily: {
        sans: ['JetBrains Mono', 'monospace'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'dot-grid': 'radial-gradient(#361b54 2px, transparent 2px)',
      },
      backgroundSize: {
        'dot-grid': '24px 24px',
      },
      boxShadow: {
        'pixel': '4px 4px 0px 0px rgba(0,0,0,1)',
        'pixel-sm': '2px 2px 0px 0px rgba(0,0,0,1)',
        'pixel-lg': '8px 8px 0px 0px rgba(0,0,0,1)',
      }
    },
  },
  plugins: [],
}
