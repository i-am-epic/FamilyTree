/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'near-black': '#0a0a0a',
        'card-bg': '#1a1a1a',
        'card-border': '#2a2a2a',
        'accent-blue': '#0a84ff',
      },
      boxShadow: {
        'apple': '0 10px 40px rgba(0, 0, 0, 0.4)',
        'apple-sm': '0 4px 16px rgba(0, 0, 0, 0.3)',
      }
    },
  },
  plugins: [],
}
