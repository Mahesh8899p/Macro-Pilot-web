/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0F1626',
          card: '#1A2332',
          input: '#252F40',
        },
        brand: {
          DEFAULT: '#FF6B3D',
          hover: '#E85A2E',
          soft: '#FFD9C8',
        },
        accent: {
          teal: '#5FC9C0',
        },
        muted: '#8B95A7',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

