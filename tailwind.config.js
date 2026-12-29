/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F2',
        green: '#006553',
        teal: '#00937E',
        sage: '#7BBC86',
        orange: '#F49401',
        ink: '#006553',
        mist: '#FAF8F2',
        brand: '#006553',
        glow: '#F49401',
        night: '#006553',
        white: '#FAF8F2',
      },
      fontFamily: {
        display: ['Poppins', 'Arial', 'sans-serif'],
        body: ['"Open Sans"', 'Arial', 'sans-serif'],
        footer: ['"Open Sans"', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
