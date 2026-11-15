/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F5F2EB',
        charcoal: '#171717',
        gold: '#B89B62',
        stone: '#E6E1D8',
        mist: '#F7F5F1',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'Times New Roman', 'serif'],
      },
      boxShadow: {
        luxe: '0 18px 45px rgba(23, 23, 23, 0.08)',
      },
      letterSpacing: {
        luxe: '0.16em',
      },
    },
  },
  plugins: [],
}
