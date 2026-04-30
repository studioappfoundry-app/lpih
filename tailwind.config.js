/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Lora', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Custom emerald tua untuk sidebar admin login
        'admin-dark': '#0a2018',
        'admin-logo': '#1a3a2a',
        // Warm off-white untuk page body admin
        'admin-bg': '#f9f7f4',
      },
    },
  },
  plugins: [],
}
