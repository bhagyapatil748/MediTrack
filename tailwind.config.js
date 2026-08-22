/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pine: {
          DEFAULT: '#1B4B43',
          light: '#2C6B5F',
          dark: '#0F332D',
        },
        mint: '#E8F3EE',
        amber: {
          DEFAULT: '#E8A33D',
          dark: '#C4811E',
        },
        cream: '#FAF9F6',
        ink: '#1F2421',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
