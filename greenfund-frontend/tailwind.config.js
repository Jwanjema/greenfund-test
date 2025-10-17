/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'Poppins',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Oxygen',
          'Ubuntu',
          'Cantarell',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        primary: '#1C6E3C',
        secondary: '#00B37E',
        accent: '#64B5F6',
        neutral: '#E8F5E9',
        highlight: '#FFD600',
        background: '#E8F5E9',
        foreground: '#2E3A2F',
      },
    },
  },
  plugins: [],
}