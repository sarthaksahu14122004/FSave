/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          cyan: '#06B6D4',
          lime: '#84CC16',
          orange: '#F97316',
          rose: '#F43F5E',
          amber: '#F59E0B',
        },
        navy: {
          950: '#070B14',
          900: '#0E1626',
          800: '#142036',
          700: '#1E2F4D',
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 25px -4px rgba(6, 182, 212, 0.45)',
        'glow-lime': '0 0 25px -4px rgba(132, 204, 22, 0.45)',
        'glow-orange': '0 0 25px -4px rgba(249, 115, 22, 0.45)',
      }
    },
  },
  plugins: [],
}
