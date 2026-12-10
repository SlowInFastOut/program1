/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        maru: ['"Hiragino Maru Gothic ProN"', '"Hiragino Maru Gothic Pro"', '"M PLUS Rounded 1c"', '"Kosugi Maru"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: '#FFF8E7',
        wood: { 100: '#F3E6CC', 200: '#E9D9B8', 300: '#C9B28A', 500: '#8A5A2B', 700: '#5B3A1E' },
        grass: { 400: '#7BC74D', 600: '#4E8A2C' },
        sky: { 200: '#BFE6FF' },
      },
    },
  },
  plugins: [],
};
