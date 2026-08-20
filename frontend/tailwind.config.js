/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fintech: {
          dark: '#0B0F19',
          darker: '#06090E',
          card: '#111827',
          cardHover: '#182234',
          border: '#1F293D',
          emerald: '#10B981',
          indigo: '#6366F1',
          blue: '#3B82F6',
          amber: '#F59E0B',
          rose: '#F43F5E',
          cyan: '#06B6D4'
        }
      }
    },
  },
  plugins: [],
}
