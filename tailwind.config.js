/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // DayFlow Custom Palette
        background: '#FAFAF8',
        'text-primary': '#2B2B2B',
        'text-secondary': '#6B6B6B',

        // Day States
        'day-empty': '#FFFFFF',
        'day-empty-border': '#E8E8E6',
        'day-partial-from': '#FFE4C4',
        'day-partial-to': '#FFD4A3',
        'day-complete': '#8BA888',
        'day-planned': '#B4D4E1',
        'reminder-dot': '#FF7F50',

        // Actions
        'action-primary': '#4A7C7E',
        'action-hover': '#5A8C8E',
      },
      fontFamily: {
        display: ['Crimson Pro', 'serif'],
        body: ['DM Sans', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.06)',
        'modal': '0 8px 24px rgba(0, 0, 0, 0.12)',
      },
    },
  },
  plugins: [],
}
